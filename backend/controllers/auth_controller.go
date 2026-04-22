package controllers

import (
	"crypto/sha256"
	"encoding/hex"
	"fmt"
	"net/http"
	"regexp"
	"time"

	"recruitment-system/db"
	"recruitment-system/models"

	"github.com/gin-gonic/gin"
)

// hashPassword creates a simple sha256 hash
func hashPassword(password string) string {
	hash := sha256.Sum256([]byte(password))
	return hex.EncodeToString(hash[:])
}

// Generate a random unique access code
func generateAccessCode() string {
	return fmt.Sprintf("ORG-%d", time.Now().Unix())
}

// Validation rules
func isValidPassword(p string) bool {
	if len(p) < 8 {
		return false
	}
	hasUpper := regexp.MustCompile(`[A-Z]`).MatchString(p)
	hasNumbers := len(regexp.MustCompile(`\d`).FindAllString(p, -1)) >= 1
	return hasUpper && hasNumbers
}

type SignUpInput struct {
	Name            string `json:"name" binding:"required"`
	Company         string `json:"company" binding:"required"`
	Position        string `json:"position" binding:"required"`
	Email           string `json:"email" binding:"required"`
	Password        string `json:"password" binding:"required"`
	ConfirmPassword string `json:"confirm_password" binding:"required"`
}

func SignUp(c *gin.Context) {
	var input SignUpInput
	if err := c.ShouldBindJSON(&input); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Invalid input formats"})
		return
	}

	if input.Password != input.ConfirmPassword {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Passwords do not match"})
		return
	}

	if !isValidPassword(input.Password) {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Password must be at least 8 chars, 1 uppercase, and 1 number"})
		return
	}

	var existing models.User
	if err := db.DB.Where("email = ?", input.Email).First(&existing).Error; err == nil {
		c.JSON(http.StatusConflict, gin.H{"error": "Email already exists"})
		return
	}

	user := models.User{
		Name:       input.Name,
		Company:    input.Company,
		Position:   input.Position,
		Email:      input.Email,
		Password:   hashPassword(input.Password),
		UniqueCode: generateAccessCode(),
	}

	db.DB.Create(&user)

	c.JSON(http.StatusCreated, gin.H{
		"message": "Account created successfully",
		"token":   user.UniqueCode,
		"user":    user,
	})
}

type SignInInput struct {
	Email    string `json:"email" binding:"required"`
	Password string `json:"password" binding:"required"`
}

func SignIn(c *gin.Context) {
	var input SignInInput
	if err := c.ShouldBindJSON(&input); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Invalid inputs"})
		return
	}

	var user models.User
	if err := db.DB.Where("email = ?", input.Email).First(&user).Error; err != nil {
		c.JSON(http.StatusUnauthorized, gin.H{"error": "Invalid email or password"})
		return
	}

	if user.Password != hashPassword(input.Password) {
		c.JSON(http.StatusUnauthorized, gin.H{"error": "Invalid email or password"})
		return
	}

	c.JSON(http.StatusOK, gin.H{
		"token": user.UniqueCode,
		"user":  user,
	})
}
