package main

import (
	"log"
	"os"

	"recruitment-system/controllers"
	"recruitment-system/db"
	"recruitment-system/models"

	"github.com/gin-contrib/cors"
	"github.com/gin-gonic/gin"
	"github.com/joho/godotenv"
)

func main() {
	// 1. Load Environment Variables
	err := godotenv.Load()
	if err != nil {
		log.Println("No .env file found, using defaults if any")
	}

	// 2. Connect to Database and Migrate Models
	db.ConnectDatabase()
	db.DB.AutoMigrate(&models.Employee{}, &models.User{}, &models.ActivityLog{})

	// 3. Setup Router
	r := gin.Default()
	
	// Enable CORS for frontend connection
	config := cors.DefaultConfig()
	config.AllowOrigins = []string{"*"} // Allow any origins in dev
	config.AllowMethods = []string{"GET", "POST", "PUT", "PATCH", "DELETE"}
	config.AllowHeaders = []string{"Origin", "Content-Length", "Content-Type", "Authorization"}
	r.Use(cors.New(config))

	// Serve Static Files (resumes) if needed
	r.Static("/resumes", "../data/resumes")

	// 4. API Routes
	api := r.Group("/api")
	{
		// Dashboard & Analytics
		api.GET("/dashboard", controllers.AdvancedAnalytics)

		// Auth
		api.POST("/auth/signup", controllers.SignUp)
		api.POST("/auth/signin", controllers.SignIn)

		// Employees
		api.POST("/employees", controllers.AddEmployee)
		api.POST("/employees/bulk", controllers.BulkUpload)
		api.DELETE("/employees/bulk", controllers.BulkDelete) // Bulk Delete Route
		api.PUT("/employees/:id", controllers.UpdateEmployee)
		api.PATCH("/employees/:id/stage", controllers.UpdateStage) // Kanban update
		api.GET("/employees", controllers.GetEmployees)
		api.PATCH("/employees/:id/status", controllers.ToggleStatus)
		api.DELETE("/employees/:id", controllers.DeleteEmployee)

		// Resumes & Magic Parsing
		api.POST("/parse-resume", controllers.MagicParser) // Magic Button route
		api.POST("/employees/:id/resume", controllers.UploadResume)
		api.GET("/employees/:id/resume", controllers.DownloadResume)
		
		// Candidate Comms
		api.POST("/email/send", controllers.SendEmailMock)
	}

	// 5. Start Server
	port := os.Getenv("PORT")
	if port == "" {
		port = "8080"
	}
	log.Printf("Backend server checking in on :%s\n", port)
	if err := r.Run(":" + port); err != nil {
		log.Fatalf("Server failed to start: %v", err)
	}
}
