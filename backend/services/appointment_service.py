import datetime
import os

# Global database of active patient bookings
BOOKINGS_DB = [
    {
        "id": "b_1",
        "doctor_id": "doc_1",  # Dr. Sarah Jenkins
        "time_slot": "10:00 AM",
        "patient_name": "John Smith",
        "patient_email": "john.smith@email.com",
        "notes": "Regular blood pressure check.",
        "status": "active"
    },
    {
        "id": "b_2",
        "doctor_id": "doc_1",  # Dr. Sarah Jenkins
        "time_slot": "01:00 PM",
        "patient_name": "Sarah Johnson",
        "patient_email": "sarah.j@email.com",
        "notes": "Discussing recent asthma flares.",
        "status": "active"
    },
    {
        "id": "b_3",
        "doctor_id": "doc_1",  # Dr. Sarah Jenkins
        "time_slot": "04:00 PM",
        "patient_name": "Michael Brown",
        "patient_email": "m.brown@email.com",
        "notes": "Reviewing cholesterol panel results.",
        "status": "completed"
    }
]

# In-memory database of doctors and their time slots
DOCTORS_DB = [
    {
        "id": "doc_1",
        "name": "Dr. Sarah Jenkins",
        "department": "Cardiology",
        "specialty": "Heart Specialist",
        "email": "adhilabdul49@gmail.com",
        "avatar": "https://images.unsplash.com/photo-1559839734-2b71ea197ec2?auto=format&fit=crop&q=80&w=300",
        "slots": [
            {"time": "09:00 AM", "booked": False},
            {"time": "10:00 AM", "booked": True},
            {"time": "11:00 AM", "booked": False},
            {"time": "12:00 PM", "booked": False},
            {"time": "01:00 PM", "booked": True},
            {"time": "02:00 PM", "booked": False},
            {"time": "03:00 PM", "booked": False},
            {"time": "04:00 PM", "booked": True}
        ]
    },
    {
        "id": "doc_2",
        "name": "Dr. Robert Chen",
        "department": "Neurology",
        "specialty": "Brain & Nerves Specialist",
        "email": "adhilabdul49@gmail.com",
        "avatar": "https://images.unsplash.com/photo-1622253692010-333f2da6031d?auto=format&fit=crop&q=80&w=300",
        "slots": [
            {"time": "09:00 AM", "booked": True},
            {"time": "10:00 AM", "booked": False},
            {"time": "11:00 AM", "booked": False},
            {"time": "12:00 PM", "booked": True},
            {"time": "01:00 PM", "booked": False},
            {"time": "02:00 PM", "booked": False},
            {"time": "03:00 PM", "booked": True},
            {"time": "04:00 PM", "booked": False}
        ]
    },
    {
        "id": "doc_3",
        "name": "Dr. Emily Taylor",
        "department": "Dermatology",
        "specialty": "Skin & Aesthetic Care",
        "email": "adhilabdul49@gmail.com",
        "avatar": "https://images.unsplash.com/photo-1594824813573-246434de83fb?auto=format&fit=crop&q=80&w=300",
        "slots": [
            {"time": "09:00 AM", "booked": False},
            {"time": "10:00 AM", "booked": False},
            {"time": "11:00 AM", "booked": True},
            {"time": "12:00 PM", "booked": False},
            {"time": "01:00 PM", "booked": False},
            {"time": "02:00 PM", "booked": True},
            {"time": "03:00 PM", "booked": False},
            {"time": "04:00 PM", "booked": False}
        ]
    },
    {
        "id": "doc_4",
        "name": "Dr. Michael Adams",
        "department": "Pediatrics",
        "specialty": "Child Health Specialist",
        "email": "adhilabdul49@gmail.com",
        "avatar": "https://images.unsplash.com/photo-1612349317150-e413f6a5b16d?auto=format&fit=crop&q=80&w=300",
        "slots": [
            {"time": "09:00 AM", "booked": True},
            {"time": "10:00 AM", "booked": True},
            {"time": "11:00 AM", "booked": False},
            {"time": "12:00 PM", "booked": False},
            {"time": "01:00 PM", "booked": False},
            {"time": "02:00 PM", "booked": True},
            {"time": "03:00 PM", "booked": False},
            {"time": "04:00 PM", "booked": False}
        ]
    },
    {
        "id": "doc_5",
        "name": "Dr. James Wilson",
        "department": "Orthopedics",
        "specialty": "Bone & Joint Surgeon",
        "email": "adhilabdul49@gmail.com",
        "avatar": "https://images.unsplash.com/photo-1537368910025-700350fe46c7?auto=format&fit=crop&q=80&w=300",
        "slots": [
            {"time": "09:00 AM", "booked": False},
            {"time": "10:00 AM", "booked": False},
            {"time": "11:00 AM", "booked": False},
            {"time": "12:00 PM", "booked": True},
            {"time": "01:00 PM", "booked": True},
            {"time": "02:00 PM", "booked": False},
            {"time": "03:00 PM", "booked": False},
            {"time": "04:00 PM", "booked": False}
        ]
    }
]

def get_doctors():
    return DOCTORS_DB

def book_appointment(doctor_id: str, time_slot: str, patient_name: str, patient_email: str, notes: str = ""):
    # Find the doctor
    doctor = next((doc for doc in DOCTORS_DB if doc["id"] == doctor_id), None)
    if not doctor:
        return {"success": False, "message": "Doctor not found"}
    
    # Find the slot
    slot = next((s for s in doctor["slots"] if s["time"] == time_slot), None)
    if not slot:
        return {"success": False, "message": "Time slot not found"}
    
    if slot["booked"]:
        return {"success": False, "message": "Time slot is already booked"}
    
    # Mark slot as booked
    slot["booked"] = True
    
    # Prepare and dispatch mock/real email
    log_dir = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
    log_path = os.path.join(log_dir, "mock_emails.log")
    
    timestamp = datetime.datetime.utcnow().isoformat() + "Z"
    
    subject = f"🩺 NEW APPOINTMENT BOOKED - {patient_name.upper()}"
    body_content = f"""Dear {doctor['name']},

You have a new patient booking scheduled for today:

🧑 Patient Details:
   - Name: {patient_name}
   - Contact: {patient_email}

🕒 Schedule:
   - Time Slot: {time_slot} (Today)
   - Department: {doctor['department']}

📝 Reason/Notes:
   "{notes if notes else 'No additional details provided.'}"

Please log in to your MedNexa Clinical Portal to review their medical files.
"""
    
    email_logged = False
    real_email_sent = False
    email_error = None
    
    # Try sending real email if SMTP credentials are provided in .env
    smtp_host = os.getenv("SMTP_HOST")
    smtp_port = os.getenv("SMTP_PORT")
    smtp_user = os.getenv("SMTP_USER")
    smtp_pass = os.getenv("SMTP_PASS")
    
    if smtp_host and smtp_port and smtp_user and smtp_pass:
        try:
            import smtplib
            from email.mime.text import MIMEText
            from email.mime.multipart import MIMEMultipart
            
            msg = MIMEMultipart()
            msg['From'] = f"MedNexa Portal <{smtp_user}>"
            msg['To'] = doctor['email']
            msg['Subject'] = subject
            
            msg.attach(MIMEText(body_content, 'plain'))
            
            server = smtplib.SMTP(smtp_host, int(smtp_port))
            server.starttls()
            server.login(smtp_user, smtp_pass)
            server.send_message(msg)
            server.quit()
            real_email_sent = True
        except Exception as smtp_err:
            email_error = str(smtp_err)
            print(f"Failed to send real email: {smtp_err}")
            
    # Always log to mock_emails.log as a fallback/record
    email_record = f"""
========================================================================
EMAIL DISPATCH RECORD (Real Sent: {real_email_sent})
Timestamp: {timestamp}
From: MedNexa Dispatcher <appointments@mednexa.com>
To: {doctor['name']} <{doctor['email']}>
Subject: {subject}
{f"SMTP Error: {email_error}" if email_error else ""}
------------------------------------------------------------------------
{body_content}
========================================================================
"""
    try:
        with open(log_path, "a", encoding="utf-8") as f:
            f.write(email_record)
        email_logged = True
    except Exception as e:
        print(f"Error logging email: {e}")
        
    # Append booking records for the Doctor Dashboard to display
    booking_id = f"b_{len(BOOKINGS_DB) + 1}"
    BOOKINGS_DB.append({
        "id": booking_id,
        "doctor_id": doctor_id,
        "time_slot": time_slot,
        "patient_name": patient_name,
        "patient_email": patient_email,
        "notes": notes,
        "status": "active"
    })
        
    return {
        "success": True,
        "message": f"Appointment successfully booked with {doctor['name']} at {time_slot}!",
        "email_logged": email_logged,
        "real_email_sent": real_email_sent,
        "email_error": email_error,
        "doctor": doctor
    }

def get_appointments_by_doctor(doctor_id: str):
    return [b for b in BOOKINGS_DB if b["doctor_id"] == doctor_id]

def complete_appointment(doctor_id: str, time_slot: str):
    booking = next((b for b in BOOKINGS_DB if b["doctor_id"] == doctor_id and b["time_slot"] == time_slot), None)
    if booking:
        booking["status"] = "completed"
        return {"success": True, "booking": booking}
    return {"success": False, "message": "Booking not found"}
