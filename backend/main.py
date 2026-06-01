from fastapi import FastAPI, UploadFile, File, Form, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
import os
from dotenv import load_dotenv

# Import services
from services.ai_service import analyze_symptoms, analyze_prescription, analyze_medical_image, analyze_pill_image
from services.rag_service import get_chat_response
from services import appointment_service, doctor_service

load_dotenv()

app = FastAPI(title="MedNexa AI Backend")

# Allow CORS for local Vite dev server and common development ports
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://127.0.0.1:5173",
        "http://localhost:5174",
        "http://127.0.0.1:5174",
        "http://localhost:3000",
        "http://127.0.0.1:3000",
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

class SymptomInput(BaseModel):
    symptoms: str

class ChatInput(BaseModel):
    message: str
    session_id: str = "default"

@app.get("/")
def read_root():
    return {"status": "ok", "message": "MedNexa AI Backend is running"}

@app.post("/api/symptom-checker")
async def check_symptoms(input_data: SymptomInput):
    result = await analyze_symptoms(input_data.symptoms)
    return {"analysis": result}

@app.post("/api/prescription-analyzer")
async def analyze_rx(file: UploadFile = File(...)):
    content = await file.read()
    result = await analyze_prescription(content)
    return {"analysis": result}

@app.post("/api/medical-image-analyzer")
async def analyze_medical_img(file: UploadFile = File(...)):
    content = await file.read()
    result = await analyze_medical_image(content)
    return {"analysis": result}

@app.post("/api/pill-identifier")
async def analyze_pill(file: UploadFile = File(...)):
    content = await file.read()
    result = await analyze_pill_image(content)
    return {"analysis": result}

class BookingInput(BaseModel):
    doctor_id: str
    time_slot: str
    patient_name: str
    patient_email: str
    notes: str = ""

@app.post("/api/chat")
async def chat(input_data: ChatInput):
    result = await get_chat_response(input_data.message, input_data.session_id)
    return {"response": result}

@app.get("/api/doctors")
def get_all_doctors():
    return appointment_service.get_doctors()

@app.post("/api/book-appointment")
def book_new_appointment(data: BookingInput):
    res = appointment_service.book_appointment(
        doctor_id=data.doctor_id,
        time_slot=data.time_slot,
        patient_name=data.patient_name,
        patient_email=data.patient_email,
        notes=data.notes
    )
    if not res["success"]:
        raise HTTPException(status_code=400, detail=res["message"])
    return res

class NotesInput(BaseModel):
    notes: str

class DiagnosticInput(BaseModel):
    conditions_and_symptoms: str

class InteractionInput(BaseModel):
    patient_conditions: list
    patient_medications: list
    new_med_name: str
    new_med_dosage: str

class CompleteInput(BaseModel):
    doctor_id: str
    time_slot: str

@app.post("/api/doctor/summarize-notes")
async def summarize_notes(input_data: NotesInput):
    result = await doctor_service.summarize_clinical_notes(input_data.notes)
    return {"analysis": result}

@app.post("/api/doctor/differential")
async def get_differential(input_data: DiagnosticInput):
    result = await doctor_service.get_differential_diagnosis(input_data.conditions_and_symptoms)
    return {"analysis": result}

@app.post("/api/doctor/check-interactions")
async def check_interactions(input_data: InteractionInput):
    result = await doctor_service.check_prescription_interactions(
        patient_conditions=input_data.patient_conditions,
        patient_medications=input_data.patient_medications,
        new_med_name=input_data.new_med_name,
        new_med_dosage=input_data.new_med_dosage
    )
    return {"analysis": result}

@app.get("/api/doctor/appointments")
def get_doc_appointments(doctor_id: str):
    return appointment_service.get_appointments_by_doctor(doctor_id)

@app.post("/api/doctor/appointments/complete")
def complete_doc_appointment(data: CompleteInput):
    res = appointment_service.complete_appointment(data.doctor_id, data.time_slot)
    if not res["success"]:
        raise HTTPException(status_code=400, detail=res["message"])
    return res

if __name__ == "__main__":
    import uvicorn
    uvicorn.run("main:app", host="0.0.0.0", port=8000, reload=True)
