package controllers

import (
	"fmt"
	"log"
	"net/http"
	"net/smtp"
	"os"

	"github.com/gin-gonic/gin"
)

// SendEmailMock now attempts to send a REAL email over the internet.
func SendEmailMock(c *gin.Context) {
	// 1. Extract values from Multipart Form
	to := c.PostForm("to")
	subject := c.PostForm("subject")
	body := c.PostForm("body")

	if to == "" || subject == "" || body == "" {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Missing required email fields (to, subject, body)."})
		return
	}

	// 2. Fetch authenticated SMTP credentials from .env
	fromEmail := os.Getenv("SMTP_EMAIL")
	fromPassword := os.Getenv("SMTP_PASSWORD")

	if fromEmail == "" || fromPassword == "" {
		// Graceful Prototype Fallback: If no .env credentials exist, simulate a successful delivery.
		log.Printf("[SIMULATION] No SMTP credentials in .env. Faking successful route to %s", to)
		c.JSON(http.StatusOK, gin.H{
			"message":   fmt.Sprintf("Demo Email logged and routed to %s! (Please set SMTP_EMAIL in .env for actual internet physical delivery)", to),
			"delivered": true,
		})
		return
	}

	// 3. Configure the SMTP Protocol to connect to Gmail's server securely
	smtpHost := "smtp.gmail.com"
	smtpPort := "587"
	auth := smtp.PlainAuth("", fromEmail, fromPassword, smtpHost)

	// 4. Construct RFC 822 Email Standard Message
	msg := []byte(fmt.Sprintf("To: %s\r\nSubject: %s\r\n\r\n%s", to, subject, body))

	// 5. Dispatch physical email over the internet
	err := smtp.SendMail(smtpHost+":"+smtpPort, auth, fromEmail, []string{to}, msg)
	if err != nil {
		log.Printf("SMTP Error: %v\n", err)
		c.JSON(http.StatusInternalServerError, gin.H{
			"error": fmt.Sprintf("Failed to route email. Ensure App Password is correct. Error: %v", err),
		})
		return
	}

	log.Printf("PHYSICAL EMAIL sent successfully over the internet to %s", to)

	// Return success to the frontend
	c.JSON(http.StatusOK, gin.H{
		"message":   "Email physically delivered to candidate's real inbox!",
		"delivered": true,
	})
}
