package models

import (
	"time"

	"gorm.io/gorm"
)

type Employee struct {
	ID                 uint           `gorm:"primaryKey" json:"id"`
	UniqueID           string         `gorm:"uniqueIndex;not null" json:"unique_id"`
	Name               string         `gorm:"not null" json:"name"`
	Location           string         `gorm:"not null" json:"location"`
	Mobile             string         `gorm:"not null" json:"mobile"`
	Skills             string         `gorm:"not null" json:"skills"` // Example: "React, Golang, Postgres"
	Status             string         `gorm:"default:'Active'" json:"status"` // "Active" or "Inactive"
	Stage              string         `gorm:"default:'Applied'" json:"stage"` // Applied, Sourced, Interviewing, Offered, Hired
	ResumeFilename     string         `json:"resume_filename"` // e.g. 1234_resume.pdf
	ResumeOriginalName string         `json:"resume_original_name"` // The real name
	Activities         []ActivityLog  `json:"activities" gorm:"foreignKey:EmployeeID"`
	CreatedAt          time.Time      `json:"created_at"`
	UpdatedAt          time.Time      `json:"updated_at"`
	DeletedAt          gorm.DeletedAt `gorm:"index" json:"-"`
}

type ActivityLog struct {
	ID         uint      `gorm:"primaryKey" json:"id"`
	EmployeeID uint      `json:"employee_id"`
	Action     string    `json:"action"` // e.g. "Moved to Interviewing", "Resume Imported"
	Date       time.Time `json:"date"`
}
