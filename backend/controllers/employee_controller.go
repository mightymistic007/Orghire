package controllers

import (
	"fmt"
	"math/rand"
	"net/http"
	"os"
	"path/filepath"
	"strings"

	"recruitment-system/db"
	"recruitment-system/models"

	"github.com/gin-gonic/gin"
	"github.com/xuri/excelize/v2"
)

// AddEmployee creates a new employee profile
func AddEmployee(c *gin.Context) {
	var input struct {
		UniqueID string `json:"unique_id" binding:"required"`
		Name     string `json:"name" binding:"required"`
		Location string `json:"location" binding:"required"`
		Mobile   string `json:"mobile" binding:"required"`
		Skills   string `json:"skills" binding:"required"`
	}

	if err := c.ShouldBindJSON(&input); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	employee := models.Employee{
		UniqueID: input.UniqueID,
		Name:     input.Name,
		Location: input.Location,
		Mobile:   input.Mobile,
		Skills:   input.Skills,
		Status:   "Active",
	}

	if err := db.DB.Create(&employee).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Could not create employee. Ensure UniqueID is unique."})
		return
	}

	c.JSON(http.StatusOK, gin.H{"data": employee})
}

// GetEmployees fetches and filters employees
func GetEmployees(c *gin.Context) {
	var employees []models.Employee
	query := db.DB.Model(&models.Employee{}).Preload("Activities")

	// Filtering
	if uniqueID := c.Query("unique_id"); uniqueID != "" {
		query = query.Where("unique_id ILIKE ?", "%"+uniqueID+"%")
	}
	if name := c.Query("name"); name != "" {
		query = query.Where("name ILIKE ?", "%"+name+"%")
	}
	if location := c.Query("location"); location != "" {
		query = query.Where("location ILIKE ?", "%"+location+"%")
	}
	if mobile := c.Query("mobile"); mobile != "" {
		query = query.Where("mobile LIKE ?", "%"+mobile+"%")
	}
	if skills := c.Query("skills"); skills != "" {
		query = query.Where("skills ILIKE ?", "%"+skills+"%")
	}

	query.Find(&employees)
	c.JSON(http.StatusOK, gin.H{"data": employees})
}

// ToggleStatus activates or deactivates a profile
func ToggleStatus(c *gin.Context) {
	var employee models.Employee
	if err := db.DB.Where("id = ?", c.Param("id")).First(&employee).Error; err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Employee not found"})
		return
	}

	newStatus := "Active"
	if employee.Status == "Active" {
		newStatus = "Inactive"
	}

	db.DB.Model(&employee).Update("status", newStatus)
	c.JSON(http.StatusOK, gin.H{"data": employee, "message": "Status updated successfully"})
}

// UploadResume handles file uploads for an employee
func UploadResume(c *gin.Context) {
	var employee models.Employee
	if err := db.DB.Where("id = ?", c.Param("id")).First(&employee).Error; err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Employee not found"})
		return
	}

	// Make sure directory exists
	os.MkdirAll("../data/resumes", os.ModePerm)

	file, err := c.FormFile("resume")
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "No file uploaded!"})
		return
	}

	filename := fmt.Sprintf("%d_%s", employee.ID, strings.ReplaceAll(file.Filename, " ", "_"))
	filepath := filepath.Join("../data/resumes", filename)

	if err := c.SaveUploadedFile(file, filepath); err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Unable to save file"})
		return
	}

	db.DB.Model(&employee).Updates(models.Employee{
		ResumeFilename:     filename,
		ResumeOriginalName: file.Filename,
	})

	c.JSON(http.StatusOK, gin.H{"message": "File uploaded successfully", "data": employee})
}

// DownloadResume sends the stored file to the client
func DownloadResume(c *gin.Context) {
	var employee models.Employee
	if err := db.DB.Where("id = ?", c.Param("id")).First(&employee).Error; err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Employee not found"})
		return
	}

	if employee.ResumeFilename == "" {
		c.JSON(http.StatusNotFound, gin.H{"error": "No resume found for this employee"})
		return
	}

	filepath := filepath.Join("../data/resumes", employee.ResumeFilename)
	c.FileAttachment(filepath, employee.ResumeOriginalName)
}

// DeleteEmployee completely removes an employee and their associated resume file from the database
func DeleteEmployee(c *gin.Context) {
	var employee models.Employee
	// Find the employee first so we can get the filename to delete
	if err := db.DB.Where("id = ?", c.Param("id")).First(&employee).Error; err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "Employee not found"})
		return
	}

	// Delete the file from the filesystem if it exists
	if employee.ResumeFilename != "" {
		filepath := filepath.Join("../data/resumes", employee.ResumeFilename)
		_ = os.Remove(filepath) // ignore error if file was already physically removed
	}

	// Hard delete from DB to enforce permanent removal as requested
	if err := db.DB.Unscoped().Delete(&employee).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Could not delete employee record"})
		return
	}

	c.JSON(http.StatusOK, gin.H{"message": "Employee and associated resume deleted successfully"})
}

// UpdateEmployee directly modifies an employee's details (Name, Location, Mobile, Skills)
func UpdateEmployee(c *gin.Context) {
	id := c.Param("id")
	var emp models.Employee

	if err := db.DB.First(&emp, id).Error; err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "Employee not found"})
		return
	}

	var input struct {
		Name     string `json:"name"`
		Location string `json:"location"`
		Mobile   string `json:"mobile"`
		Skills   string `json:"skills"`
	}

	if err := c.ShouldBindJSON(&input); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	if input.Name != "" { emp.Name = input.Name }
	if input.Location != "" { emp.Location = input.Location }
	if input.Mobile != "" { emp.Mobile = input.Mobile }
	if input.Skills != "" { emp.Skills = input.Skills }

	if err := db.DB.Save(&emp).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to update profile"})
		return
	}

	c.JSON(http.StatusOK, gin.H{"data": emp})
}

// BulkUpload reads an Excel file and creates employees in bulk
func BulkUpload(c *gin.Context) {
	file, err := c.FormFile("file")
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "No file uploaded!"})
		return
	}

	src, err := file.Open()
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Could not read file"})
		return
	}
	defer src.Close()

	xlsx, err := excelize.OpenReader(src)
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Failed to parse excel file. Please upload a .xlsx file."})
		return
	}

	// Read the first sheet
	firstSheet := xlsx.GetSheetName(0)
	rows, err := xlsx.GetRows(firstSheet)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Could not read rows from the first sheet"})
		return
	}

	var imported int
	var skipped int

	for i, row := range rows {
		if i == 0 { // Skip the header row
			continue
		}

		if len(row) == 0 || strings.TrimSpace(row[0]) == "" {
			continue // skip empty rows
		}

		var uid, name, loc, mobile, skills string
		if len(row) >= 5 {
			// Expect: UID, Name, Location, Mobile, Skills
			uid = strings.TrimSpace(row[0])
			name = strings.TrimSpace(row[1])
			loc = strings.TrimSpace(row[2])
			mobile = strings.TrimSpace(row[3])
			skills = strings.TrimSpace(row[4])
		} else if len(row) >= 4 {
			// Expect: Name, Location, Mobile, Skills
			uid = fmt.Sprintf("EMP-XL-%d%d", rand.Intn(90), i)
			name = strings.TrimSpace(row[0])
			loc = strings.TrimSpace(row[1])
			mobile = strings.TrimSpace(row[2])
			skills = strings.TrimSpace(row[3])
		} else {
			skipped++
			continue
		}

		emp := models.Employee{
			UniqueID: uid,
			Name:     name,
			Location: loc,
			Mobile:   mobile,
			Skills:   skills,
			Status:   "Active",
		}

		if err := db.DB.Create(&emp).Error; err != nil {
			skipped++
		} else {
			imported++
		}
	}

	c.JSON(http.StatusOK, gin.H{"message": fmt.Sprintf("Imported %d records successfully. Skipped/Failed: %d", imported, skipped)})
}
