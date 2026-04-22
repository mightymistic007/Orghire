package controllers

import (
	"net/http"
	"sort"
	"strings"

	"recruitment-system/db"
	"recruitment-system/models"

	"github.com/gin-gonic/gin"
)

// DashboardAnalytics fetches counts and top skills
func DashboardAnalytics(c *gin.Context) {
	var employees []models.Employee
	db.DB.Find(&employees)

	// Calculate region/location distribution
	regionCount := make(map[string]int)
	skillCount := make(map[string]int)

	for _, emp := range employees {
		// Group by Location
		location := strings.TrimSpace(emp.Location)
		if location != "" {
			regionCount[location]++
		}

		// Group by Skills (assuming comma separated)
		skills := strings.Split(emp.Skills, ",")
		for _, s := range skills {
			skill := strings.TrimSpace(s)
			if skill != "" {
				skillCount[skill]++
			}
		}
	}

	// Sort and get Top 10 skills
	type SkillData struct {
		Name  string `json:"name"`
		Count int    `json:"count"`
	}
	var sortedSkills []SkillData
	for k, v := range skillCount {
		sortedSkills = append(sortedSkills, SkillData{Name: k, Count: v})
	}

	sort.Slice(sortedSkills, func(i, j int) bool {
		return sortedSkills[i].Count > sortedSkills[j].Count
	})

	top10 := sortedSkills
	if len(sortedSkills) > 10 {
		top10 = sortedSkills[:10]
	}

	// Define keyword rules for domains
	domainMatching := map[string][]string{
		"Web & Frontend":    {"html", "css", "javascript", "js", "react", "angular", "vue", "tailwind", "bootstrap", "typescript"},
		"Backend & Core":    {"node", "python", "java", "c++", "c#", "golang", "go", "php", "laravel", "spring", "ruby", "django", "flask"},
		"AI, Data & ML":     {"pandas", "numpy", "machine learning", "ml", "deep learning", "dl", "artificial intelligence", "sql", "postgres", "mysql", "mongodb", "tensorflow", "pytorch", "data analyst", "data visualization"},
		"Cloud & DevOps":    {"docker", "kubernetes", "aws", "azure", "gcp", "linux", "ci/cd", "git"},
		"Mobile App Dev":    {"react native", "flutter", "swift", "kotlin", "android", "ios"},
	}

	// Organize into domains
	domainData := make(map[string][]SkillData)
	
	for name, count := range skillCount {
		skillLower := strings.ToLower(name)
		assignedDomain := "Other Skills"
		
		for domain, keys := range domainMatching {
			for _, key := range keys {
				if strings.Contains(skillLower, key) {
					assignedDomain = domain
					break
				}
			}
			if assignedDomain != "Other Skills" {
				break
			}
		}
		
		domainData[assignedDomain] = append(domainData[assignedDomain], SkillData{Name: name, Count: count})
	}

	// Sort skills inside each domain descending
	for domain := range domainData {
		skills := domainData[domain]
		sort.Slice(skills, func(i, j int) bool {
			return skills[i].Count > skills[j].Count
		})
		// Cap each domain at top 15 skills to avoid overwhelming UI
		if len(skills) > 15 {
			skills = skills[:15]
		}
		domainData[domain] = skills
	}

	c.JSON(http.StatusOK, gin.H{
		"regions":       regionCount,
		"top_skills":    top10,             // Legacy flat list just in case
		"skill_domains": domainData,        // Grouped domains
		"total":         len(employees),
	})
}
