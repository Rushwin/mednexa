Write-Host "Starting MedNexa Full-Stack Application..." -ForegroundColor Green

# Start backend FastAPI server in a new powershell process
Write-Host "Starting FastAPI Backend on port 8000..." -ForegroundColor Cyan
Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd backend; .\venv\Scripts\activate; uvicorn main:app --reload --port 8000"

# Start Vite Frontend dev server in the current process
Write-Host "Starting Vite Frontend..." -ForegroundColor Cyan
npm run dev
