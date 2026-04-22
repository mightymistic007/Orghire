//go:build ignore

package main

import (
	"log"
	"os"
	"path/filepath"
	"regexp"
	"strings"
	"io"
	"fmt"
	"bytes"
	"time"

	"recruitment-system/db"
	"recruitment-system/models"

	"github.com/joho/godotenv"
	"github.com/ledongthuc/pdf"
)

var knownSkills = []string{
	"React", "Golang", "Postgres", "Python", "Java", "Node.js", "Docker",
	"AWS", "Kubernetes", "Typescript", "Vue.js", "Ruby", "Figma", "C++",
	"Machine Learning", "Pandas", "GraphQL", "Firebase", "SQL", "C#",
	".NET", "Spring Boot", "MySQL", "UI/UX", "HTML", "CSS", "Angular",
	"React Native", "Vue", "Next.js", "Django", "FastAPI",
}

func main() {
	// 1. Load Environment Variables
	err := godotenv.Load(".env")
	if err != nil {
		log.Println("No .env file found, using defaults if any")
	}

	// 2. Connect to Database and Migrate Models
	db.ConnectDatabase()
	db.DB.AutoMigrate(&models.Employee{})

	// 3. Setup Directories
	resumeDir := "../resumes"
	dataDir := "../data/resumes"

	if err := os.MkdirAll(dataDir, os.ModePerm); err != nil {
		log.Fatalf("Failed to create data directory: %v", err)
	}

	files, err := os.ReadDir(resumeDir)
	if err != nil {
		log.Fatalf("Could not read resumes directory. Ensure %s exists: %v", resumeDir, err)
	}

	log.Printf("Starting ingestion of resumes from %s...\n", resumeDir)

	count := 0
	for _, f := range files {
		if f.IsDir() || !strings.HasSuffix(strings.ToLower(f.Name()), ".pdf") {
			continue
		}

		filePath := filepath.Join(resumeDir, f.Name())
		log.Printf("Processing %s...", f.Name())

		content, err := readPdf(filePath)
		if err != nil {
			log.Printf("Warning: failed to read text from %s: %v\n", f.Name(), err)
		}

		name := extractName(content, f.Name())
		mobile := extractMobile(content)
		skills := extractSkills(content)
		if skills == "" {
			skills = "Pending classification"
		}
		if mobile == "" {
			mobile = "Unknown"
		}

		// Update existing records instead of skipping
		var existing models.Employee
		if err := db.DB.Where("resume_original_name = ?", f.Name()).First(&existing).Error; err == nil {
			db.DB.Model(&existing).Updates(map[string]interface{}{
				"name":   name,
				"mobile": mobile,
				"skills": skills,
			})
			log.Printf(" -> Updated existing record: %s\n", f.Name())
			continue
		}

		// Create Employee Record
		emp := models.Employee{
			UniqueID:           fmt.Sprintf("EMP-FILE-%d", time.Now().UnixMilli()+int64(count)),
			Name:               name,
			Location:           "Unknown",
			Mobile:             mobile,
			Skills:             skills,
			Status:             "Active",
			ResumeOriginalName: f.Name(),
		}

		if err := db.DB.Create(&emp).Error; err != nil {
			log.Printf(" -> Error saving DB record: %v\n", err)
			continue
		}

		// Copy file to serving folder
		newFilename := fmt.Sprintf("%d_%s", emp.ID, strings.ReplaceAll(f.Name(), " ", "_"))
		newFilepath := filepath.Join(dataDir, newFilename)

		if err := copyFile(filePath, newFilepath); err != nil {
			log.Printf(" -> Error copying file: %v\n", err)
			continue
		}

		db.DB.Model(&emp).Update("resume_filename", newFilename)

		log.Printf(" -> Successfully ingested %s (ID: %d)\n", name, emp.ID)
		count++
	}

	log.Printf("Ingestion completed! %d new resumes added.\n", count)
}

func readPdf(path string) (string, error) {
	f, r, err := pdf.Open(path)
	if err != nil {
		return "", err
	}
	defer f.Close()

	var buf bytes.Buffer
	b, err := r.GetPlainText()
	if err != nil {
		return "", err
	}
	_, err = buf.ReadFrom(b)
	return buf.String(), err
}

func extractName(content, filename string) string {
	// PRIMARY: Filename extraction
	name := strings.TrimSuffix(filename, filepath.Ext(filename))
	name = regexp.MustCompile(`(?i)(resume|cv|final|new|updated|draft|profile)`).ReplaceAllString(name, "")
	name = regexp.MustCompile(`[0-9\(\)\-_]+`).ReplaceAllString(name, " ")
	name = regexp.MustCompile(`([a-z])([A-Z])`).ReplaceAllString(name, "${1} ${2}")
	name = strings.Join(strings.Fields(name), " ")
	name = strings.TrimSpace(name)

	// If filename gave a perfect First & Last name, trust it immediately
	if len(strings.Fields(name)) >= 2 {
		return strings.Title(strings.ToLower(name))
	}

	// FALLBACK: Deep PDF Text Analysis Using Multiple Tiers
	stopWords := []string{
		"resume", "cv", "curriculum", "vitae", "portfolio", "profile", "skills",
		"education", "experience", "project", "projects", "contact", "email",
		"mobile", "phone", "linkedin", "github", "summary", "objective",
		"address", "publications", "page", "position", "responsibility",
		"coursework", "languages", "degree", "university", "institute", "year",
		"marks", "grade", "school", "college", "programming", "analytics",
		"tech", "databases", "framework", "interest", "certification",
		"secondary", "board", "cgpa", "percentage", "declaration", "hobbies",
		"b.tech", "btech", "m.tech", "mtech", "bachelor", "master", "phd", "present",
		"machine learning", "artificial", "intelligence", "engineering", "science",
	}

	lines := strings.Split(content, "\n")
	var validLines []string

	for _, line := range lines {
		trimmed := strings.TrimSpace(line)
		if trimmed != "" {
			validLines = append(validLines, trimmed)
		}
	}

	// CASE 1: Look for the line IMMEDIATELY above an email address! (Extremely common in CVs)
	for i, line := range validLines {
		if strings.Contains(line, "@") && strings.Contains(line, ".") && i > 0 {
			candidate := regexp.MustCompile(`[^a-zA-Z\s]`).ReplaceAllString(validLines[i-1], "")
			candidate = strings.Join(strings.Fields(candidate), " ")
			if len(strings.Fields(candidate)) >= 1 && len(strings.Fields(candidate)) <= 6 {
				return strings.Title(strings.ToLower(candidate))
			}
		}
	}

	// CASE 2: Scan the top lines ignoring all known stop words
	for i := 0; i < len(validLines); i++ {
		if i > 80 {
			break
		}

		line := validLines[i]
		cleanLine := regexp.MustCompile(`[^a-zA-Z\s]`).ReplaceAllString(line, "")
		cleanLine = strings.Join(strings.Fields(cleanLine), " ")

		if len(cleanLine) < 3 || len(cleanLine) > 50 {
			continue
		}

		parts := strings.Fields(cleanLine)
		if len(parts) == 0 || len(parts) > 6 {
			continue // Accepts extremely long names up to 6 distinct words
		}

		isInvalid := false
		lowerLine := strings.ToLower(cleanLine)
		for _, stop := range stopWords {
			if strings.Contains(lowerLine, stop) {
				isInvalid = true
				break
			}
		}

		if regexp.MustCompile(`[a-z][A-Z]`).MatchString(cleanLine) {
			isInvalid = true
		}

		if !isInvalid {
			return strings.Title(strings.ToLower(cleanLine))
		}
	}

	// CASE 3: Complete Failure (e.g. PDF is just a scanned photo and has 0 text)
	// Fall back to using whatever the 1-word filename gave us.
	if len(name) > 2 {
		return strings.Title(strings.ToLower(name))
	}

	return "Unknown Candidate"
}

func extractMobile(content string) string {
	patterns := []string{
		// 1. Strict International/National format e.g. +91-9876543210, 1-800-555-0199, (123) 456-7890
		`(?i)(?:\+?\d{1,3}?)?[-.\s]?\(?\d{3}\)?[-.\s]?\d{3}[-.\s]?\d{4}`,
		// 2. Loose grouping of 10 to 15 digits (e.g. +91 98 76 54 32 10)
		`(?:[\+\-\(\)\s]*\d){10,15}`,
	}

	digitScrubber := regexp.MustCompile(`\D`)
	
	for _, p := range patterns {
		re := regexp.MustCompile(p)
		for _, match := range re.FindAllString(content, -1) {
			digitsOnly := digitScrubber.ReplaceAllString(match, "")
			
			// Verify it represents a realistic phone length
			if len(digitsOnly) >= 10 && len(digitsOnly) <= 15 {
				return strings.Join(strings.Fields(strings.TrimSpace(match)), " ")
			}
		}
	}
	return ""
}

func extractSkills(content string) string {
	found := []string{}
	lowerContent := strings.ToLower(content)

	for _, skill := range knownSkills {
		if strings.Contains(lowerContent, strings.ToLower(skill)) {
			found = append(found, skill)
		}
	}

	if len(found) == 0 {
		return ""
	}
	return strings.Join(found, ", ")
}

func copyFile(src, dst string) error {
	in, err := os.Open(src)
	if err != nil {
		return err
	}
	defer in.Close()

	out, err := os.Create(dst)
	if err != nil {
		return err
	}
	defer out.Close()

	_, err = io.Copy(out, in)
	if err != nil {
		return err
	}
	return out.Close()
}
