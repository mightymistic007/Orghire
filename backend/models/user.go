package models

import "time"

type User struct {
	ID        uint      `json:"id" gorm:"primaryKey"`
	Name      string    `json:"name" binding:"required"`
	Company   string    `json:"company" binding:"required"`
	Position  string    `json:"position" binding:"required"`
	Email     string    `json:"email" binding:"required" gorm:"unique"`
	Password  string    `json:"-"` // never return password in JSON
	UniqueCode string   `json:"unique_code"`
	CreatedAt time.Time `json:"created_at"`
	UpdatedAt time.Time `json:"updated_at"`
}
