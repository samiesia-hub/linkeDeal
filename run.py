import os
import sys

def main():
    """Validates dependencies and starts the FastAPI server locally."""
    # Print welcome banner
    print("=" * 80)
    print("                     LINKE_DEAL BACKEND BOOT MANAGER                     ")
    print("=" * 80)
    
    # 1. Check for .env file
    if not os.path.exists(".env"):
        print("[WARNING] No '.env' file detected!")
        print("          We recommend copying '.env.example' to '.env' and adding your actual credentials.")
        print("          Falling back to default environment variables.")
        print("-" * 80)

    # 2. Check for critical dependencies
    try:
        import fastapi
        import uvicorn
        import sqlmodel
        import psycopg2
        import pypdf
        import jwt
        import bcrypt
        import groq
    except ImportError as e:
        missing_pkg = str(e).split("name ")[-1].strip("'")
        print(f"[CRITICAL ERROR] Missing required package: {missing_pkg}")
        print("                 Please install all dependencies using the command:")
        print("                 pip install -r requirements.txt")
        print("=" * 80)
        sys.exit(1)

    # 3. Boot server using Uvicorn
    print("[INFO] Launching Uvicorn local development server...")
    print("[INFO] Web App Swagger Docs will be available at: http://127.0.0.1:8000/docs")
    print("[INFO] Press CTRL+C to terminate.")
    print("-" * 80)
    
    uvicorn.run(
        "app.main:app",
        host="127.0.0.1",
        port=8000,
        reload=True
    )

if __name__ == "__main__":
    main()
