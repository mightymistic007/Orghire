package controllers

import (
	"bytes"
	"fmt"
	"mime/multipart"
	"net/http"
	"strings"
	"time"

	"recruitment-system/db"
	"recruitment-system/models"

	"github.com/gin-gonic/gin"
	"github.com/ledongthuc/pdf"
)

// logActivity is a helper that saves activities into the timeline
func logActivity(empID uint, action string) {
	activity := models.ActivityLog{
		EmployeeID: empID,
		Action:     action,
		Date:       time.Now(),
	}
	db.DB.Create(&activity)
}

// UpdateStage handles drag-and-drop Kanban updates
func UpdateStage(c *gin.Context) {
	var emp models.Employee
	if err := db.DB.Where("id = ?", c.Param("id")).First(&emp).Error; err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "Employee not found"})
		return
	}

	var input struct {
		Stage string `json:"stage" binding:"required"`
	}
	if err := c.ShouldBindJSON(&input); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	emp.Stage = input.Stage
	if err := db.DB.Save(&emp).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to update stage"})
		return
	}

	logActivity(emp.ID, fmt.Sprintf("Moved to %s", input.Stage))

	c.JSON(http.StatusOK, gin.H{"message": "Stage updated"})
}

// BulkDelete handles deletion of mass candidates
func BulkDelete(c *gin.Context) {
	var input struct {
		IDs []uint `json:"ids" binding:"required"`
	}
	if err := c.ShouldBindJSON(&input); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	// Delete from DB (Unscoped enables hard delete)
	if err := db.DB.Unscoped().Where("id IN ?", input.IDs).Delete(&models.Employee{}).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to batch delete selected employees"})
		return
	}

	c.JSON(http.StatusOK, gin.H{"message": "Employees deleted successfully"})
}

// MagicParser interprets PDF buffers on the fly
func MagicParser(c *gin.Context) {
	file, err := c.FormFile("resume")
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "No file uploaded!"})
		return
	}

	// Restrict size and map magic button logic
	if file.Size > 5*1024*1024 { // 5MB limit
		c.JSON(http.StatusBadRequest, gin.H{"error": "File exceeds 5MB limit."})
		return
	}

	f, err := file.Open()
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Cannot open uploaded file"})
		return
	}
	defer f.Close()

	pdfContent, err := readPDFFromStream(f, file.Size)
	if err != nil || len(pdfContent) == 0 {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to read text from PDF"})
		return
	}

	// Rudimentary Magic extraction
	pdfContentLower := strings.ToLower(pdfContent)
	skillsList := []string{"React", "Golang", "Javascript", "Node", "Python", "Java", "Docker", "AWS", "SQL", "Postgres", "Vue", "Linux", "Typescript", "Kubernetes"}
	var foundSkills []string
	for _, s := range skillsList {
		if strings.Contains(pdfContentLower, strings.ToLower(s)) {
			foundSkills = append(foundSkills, s)
		}
	}

	name := "Parsed Candidate"
	lines := strings.Split(pdfContent, "\n")
	for _, l := range lines {
		l = strings.TrimSpace(l)
		if len(l) > 3 {
			name = l
			break
		}
	}

	c.JSON(http.StatusOK, gin.H{
		"name":   name,
		"skills": strings.Join(foundSkills, ", "),
	})
}

func readPDFFromStream(f multipart.File, size int64) (string, error) {
	r, err := pdf.NewReader(f, size)
	if err != nil {
		return "", err
	}
	b, err := r.GetPlainText()
	if err != nil {
		return "", err
	}
	var buf bytes.Buffer
	buf.ReadFrom(b)
	return buf.String(), nil
}

// AdvancedAnalytics provides multi-faceted charting datasets
func AdvancedAnalytics(c *gin.Context) {
	var totalProfiles int64
	db.DB.Model(&models.Employee{}).Count(&totalProfiles)

	// Collect Kanban stages
	var stages []struct {
		Stage string
		Count int64
	}
	db.DB.Model(&models.Employee{}).Select("stage, count(*) as count").Group("stage").Scan(&stages)

	// Fetch all skills for top 5 calculation
	var emps []models.Employee
	db.DB.Select("skills, location").Find(&emps)
	
	skillCounts := make(map[string]int)
	regionCounts := make(map[string]int)

	for _, e := range emps {
		// Update Region counts
		loc := strings.TrimSpace(e.Location)
		if loc != "" {
			regionCounts[loc]++
		}

		// Update Skill Counts
		if e.Skills == "" {
			continue
		}
		parts := strings.Split(e.Skills, ",")
		for _, p := range parts {
			s := strings.TrimSpace(p)
			if s != "" {
				skillCounts[s]++
			}
		}
	}

	// Morning Briefing Metrics
	var todayAdded int64
	today := time.Now().Format("2006-01-02")
	db.DB.Model(&models.Employee{}).Where("DATE(created_at) = ?", today).Count(&todayAdded)

	var interviewingCount int64
	db.DB.Model(&models.Employee{}).Where("stage = ?", "Interviewing").Count(&interviewingCount)

	c.JSON(http.StatusOK, gin.H{
		"total_profiles": totalProfiles,
		"pipeline_stages": stages,
		"skills_breakdown": skillCounts,
		"regions_breakdown": regionCounts,
		"today_added": todayAdded,
		"interviewing_count": interviewingCount,
	})
}
