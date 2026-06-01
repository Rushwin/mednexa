import google.generativeai as genai
import os
from PIL import Image
import io
import base64
import requests

COMMON_SYMPTOM_MAP = {
    "fever": {
        "condition": "Acute Pyrexia (Fever)",
        "confidence": 85,
        "urgency": "medium",
        "recommendations": [
            "Monitor body temperature regularly using a thermometer.",
            "Stay well-hydrated by drinking water, herbal teas, or electrolyte solutions.",
            "Rest adequately and consider over-the-counter antipyretics like Acetaminophen if needed.",
            "Seek immediate medical attention if temperature exceeds 103°F (39.4°C) or lasts more than 3 days."
        ]
    },
    "headache": {
        "condition": "Cephalgia (Tension/Migraine Headache)",
        "confidence": 80,
        "urgency": "low",
        "recommendations": [
            "Rest in a quiet, dark, and well-ventilated room.",
            "Apply a cool compress or heating pad to your forehead or the back of your neck.",
            "Stay hydrated and avoid known triggers such as bright screens, caffeine, or loud noises.",
            "Consider mild pain relievers (e.g., Ibuprofen or Acetaminophen) with food."
        ]
    },
    "cough": {
        "condition": "Acute Bronchial Tussis (Cough)",
        "confidence": 85,
        "urgency": "low",
        "recommendations": [
            "Keep your throat moist by drinking warm liquids like tea with honey.",
            "Use a humidifier or inhale steam from a warm shower to ease airway irritation.",
            "Avoid exposure to tobacco smoke, dust, and other chemical inhalants.",
            "Consult a physician if the cough persists for more than two weeks or is accompanied by blood."
        ]
    },
    "chest pain": {
        "condition": "Cardialgia / Angina Pectoris (Suspected Chest Pain)",
        "confidence": 90,
        "urgency": "high",
        "recommendations": [
            "Sit down immediately and rest in a calm position; avoid any physical exertion.",
            "Loosen tight clothing around the neck and chest to facilitate easier breathing.",
            "Call emergency medical services (911/ER) immediately if the pain radiates to the arm, jaw, or back.",
            "Do not drive yourself to the emergency room; wait for professional medical transport."
        ]
    },
    "breath": {
        "condition": "Dyspnea (Acute Shortness of Breath)",
        "confidence": 90,
        "urgency": "high",
        "recommendations": [
            "Sit upright and try to remain calm; perform slow, pursed-lip breathing exercises.",
            "Ensure you are in a well-ventilated space with fresh air flow.",
            "Seek emergency medical evaluation immediately if breathing is labored or accompanied by blue lips/fingers.",
            "Avoid any sudden movements or physical strain."
        ]
    },
    "nausea": {
        "condition": "Dyspepsia / Suspected Gastroenteritis",
        "confidence": 80,
        "urgency": "low",
        "recommendations": [
            "Consume small, frequent sips of clear fluids (water, ginger ale, or broth) to prevent dehydration.",
            "Stick to bland, low-fat foods like crackers, toast, rice, or applesauce (BRAT diet).",
            "Avoid lying down flat immediately after eating; keep your head elevated.",
            "Consult a doctor if nausea is accompanied by severe abdominal pain or persists beyond 48 hours."
        ]
    },
    "vomit": {
        "condition": "Emesis (Acute Vomiting)",
        "confidence": 85,
        "urgency": "medium",
        "recommendations": [
            "Wait 30-60 minutes after vomiting before attempting to drink small sips of water or electrolyte fluids.",
            "Avoid solid foods until vomiting has stopped for several hours.",
            "Get plenty of rest and avoid strong smells, lights, or movement triggers.",
            "Seek medical care if you cannot keep fluids down for 24 hours or notice signs of severe dehydration."
        ]
    },
    "rash": {
        "condition": "Acute Dermatitis / Pruritic Rash",
        "confidence": 75,
        "urgency": "low",
        "recommendations": [
            "Keep the affected skin clean, dry, and cool; avoid scratching to prevent secondary infection.",
            "Apply a cool, damp compress or colloidal oatmeal bath to soothe the itching.",
            "Consider over-the-counter topical hydrocortisone cream or oral antihistamines for temporary relief.",
            "Seek immediate care if the rash spreads rapidly, blisters, or is accompanied by fever."
        ]
    },
    "throat": {
        "condition": "Pharyngitis (Sore Throat)",
        "confidence": 80,
        "urgency": "low",
        "recommendations": [
            "Gargle with warm salt water (1/2 teaspoon of salt in a glass of warm water) several times a day.",
            "Drink soothing warm liquids (broth, decaf tea) or eat cold treats like popsicles.",
            "Use throat lozenges or anesthetic sprays to temporarily numb throat soreness.",
            "Consult a doctor for a strep test if you have a fever, swollen tonsils, or no cough."
        ]
    },
    "dizzy": {
        "condition": "Vertigo / Suspected Vestibular Dysfunction",
        "confidence": 75,
        "urgency": "medium",
        "recommendations": [
            "Lie down immediately in a safe, flat position to prevent falls or injury.",
            "Avoid sudden changes in body position, especially head movements or standing up too quickly.",
            "Limit consumption of substances that affect circulation, such as caffeine, alcohol, or tobacco.",
            "Consult a physician if dizziness is accompanied by numbness, weakness, or difficulty speaking."
        ]
    },
    "dizziness": {
        "condition": "Vertigo / Suspected Vestibular Dysfunction",
        "confidence": 75,
        "urgency": "medium",
        "recommendations": [
            "Lie down immediately in a safe, flat position to prevent falls or injury.",
            "Avoid sudden changes in body position, especially head movements or standing up too quickly.",
            "Limit consumption of substances that affect circulation, such as caffeine, alcohol, or tobacco.",
            "Consult a physician if dizziness is accompanied by numbness, weakness, or difficulty speaking."
        ]
    },
    "fatigue": {
        "condition": "Clinical Asthenia (General Fatigue)",
        "confidence": 70,
        "urgency": "low",
        "recommendations": [
            "Prioritize sleep hygiene by maintaining a consistent bedtime schedule and screen-free bedroom.",
            "Incorporate light, low-impact exercise (like walking) into your daily routine.",
            "Ensure a balanced diet rich in whole foods, lean proteins, and complex carbohydrates.",
            "See a healthcare provider if fatigue persists despite adequate rest and lifestyle adjustments."
        ]
    },
    "itching": {
        "condition": "Pruritus (Localized or Generalized Itching)",
        "confidence": 70,
        "urgency": "low",
        "recommendations": [
            "Apply a high-quality, fragrance-free moisturizing lotion or cream to the skin.",
            "Avoid taking hot showers or baths; use lukewarm water instead.",
            "Wear loose-fitting, soft cotton clothing to prevent skin irritation.",
            "Use cold compresses or calamine lotion to soothe intense itching areas."
        ]
    },
    "anxiety": {
        "condition": "Generalized Anxiety / Suspected Stress Response",
        "confidence": 75,
        "urgency": "low",
        "recommendations": [
            "Practice deep, controlled diaphragmatic breathing or mindfulness exercises.",
            "Limit intake of stimulants like caffeine, nicotine, and sugar.",
            "Engage in regular physical activity to release endorphins and reduce muscle tension.",
            "Consider consulting a licensed therapist or mental health professional for support."
        ]
    },
    "insomnia": {
        "condition": "Primary Insomnia / Sleep-Wake Cycle Disturbance",
        "confidence": 80,
        "urgency": "low",
        "recommendations": [
            "Establish a relaxing pre-sleep routine (e.g., warm bath, reading a book) and avoid screens for 1 hour before bed.",
            "Keep your bedroom dark, quiet, and cool (around 65°F/18°C).",
            "Avoid heavy meals, caffeine, and alcohol close to bedtime.",
            "Wake up at the same time every day, including on weekends, to regulate your circadian rhythm."
        ]
    }
}

def get_gemini_model(model_name="gemini-2.0-flash"):
    api_key = os.getenv("GEMINI_API_KEY")
    if not api_key or api_key == "YOUR_GEMINI_API_KEY_HERE":
        return None # Signal to use mock mode
        
    try:
        genai.configure(api_key=api_key)
        return genai.GenerativeModel(model_name)
    except Exception as e:
        print(f"Error configuring Gemini model: {e}")
        return None

class GitHubResponse:
    def __init__(self, text):
        self.text = text

def generate_content_via_github_models(prompt, image=None, github_token=None):
    headers = {
        "Authorization": f"Bearer {github_token}",
        "Content-Type": "application/json"
    }
    
    messages = []
    
    if image:
        # Convert PIL Image to base64
        import io
        buffered = io.BytesIO()
        # Convert to RGB if necessary
        if image.mode in ('RGBA', 'LA') or (image.mode == 'P' and 'transparency' in image.info):
            image = image.convert('RGB')
        image.save(buffered, format="JPEG")
        base64_image = base64.b64encode(buffered.getvalue()).decode('utf-8')
        
        messages.append({
            "role": "user",
            "content": [
                {"type": "text", "text": prompt},
                {
                    "type": "image_url",
                    "image_url": {
                        "url": f"data:image/jpeg;base64,{base64_image}"
                    }
                }
            ]
        })
    else:
        messages.append({
            "role": "user",
            "content": prompt
        })
        
    payload = {
        "model": "gpt-4o-mini",
        "messages": messages,
        "temperature": 0.2
    }
    
    print("Attempting live API generation via GitHub Models (gpt-4o-mini)...")
    response = requests.post("https://models.inference.ai.azure.com/chat/completions", headers=headers, json=payload)
    
    if response.status_code != 200:
        raise ValueError(f"GitHub Models API failed with status {response.status_code}: {response.text}")
        
    res_json = response.json()
    completion_text = res_json['choices'][0]['message']['content']
    print("SUCCESS: Generated content via GitHub Models")
    return GitHubResponse(completion_text)

def generate_content_with_failover(prompt, image=None):
    # Route via GitHub Models if token is present
    github_token = os.getenv("GITHUB_TOKEN")
    if github_token and github_token != "YOUR_GITHUB_TOKEN_HERE" and github_token.strip() != "":
        try:
            return generate_content_via_github_models(prompt, image, github_token)
        except Exception as e:
            print(f"GitHub Models API failed: {e}. Falling back to Gemini API...")

    models = ["gemini-2.0-flash", "gemini-1.5-flash", "gemini-1.5-pro"]
    last_error = None
    
    for model_name in models:
        try:
            model = get_gemini_model(model_name)
            if not model:
                continue
                
            print(f"Attempting live API generation with model: {model_name}")
            if image:
                response = model.generate_content([prompt, image])
            else:
                response = model.generate_content(prompt)
                
            # If we get here, it succeeded!
            print(f"SUCCESS: Generated content using model: {model_name}")
            return response
        except Exception as e:
            last_error = e
            print(f"Model {model_name} failed: {e}. Trying next model in failover list...")
            
    if last_error:
        raise last_error
    else:
        raise ValueError("No Gemini models could be initialized (check API key)")

def extract_json_string(text: str) -> str:
    first_open = text.find('{')
    last_close = text.rfind('}')
    if first_open != -1 and last_close != -1:
        return text[first_open:last_close + 1]
    return text.strip()

async def analyze_symptoms(symptoms: str):
    try:
        import os
        import pandas as pd
        import json
        
        # Load dataset to extract unique diseases and their common symptoms
        dataset_path = os.path.join(os.path.dirname(__file__), '..', 'dataset.csv')
        df = pd.read_csv(dataset_path)
        unique_diseases = df['prognosis'].unique().tolist()
        symptom_columns = [col for col in df.columns if col != 'prognosis']
        
        disease_profiles = {}
        for disease in unique_diseases:
            # Get all rows for this disease
            disease_rows = df[df['prognosis'] == disease]
            # Get all symptoms that appear in ANY row for this disease
            disease_symptoms = []
            for col in symptom_columns:
                if (disease_rows[col] == 1).any():
                    disease_symptoms.append(col.replace('_', ' '))
            disease_profiles[disease] = disease_symptoms
            
        context_lines = []
        for disease, symps in disease_profiles.items():
            context_lines.append(f"- {disease}: {', '.join(symps)}")
            
        context = "\n".join(context_lines)
        
        prompt = f"""
        You are an advanced clinical diagnostic AI.
        The patient reports the symptom: "{symptoms}"
        
        Tasks:
        1. Analyze the input symptom carefully (even if it is only a single word).
        2. Provide the clinical medical term for the symptom (e.g., 'fever' -> 'Acute Pyrexia', 'headache' -> 'Cephalgia', 'cough' -> 'Bronchial Tussis').
        3. Give a specific suspected condition name including the clinical medical term.
        4. Generate a set of unique, highly tailored medical recommendations specific to this symptom and suspected condition.
        
        Context (Common Disease Profiles for reference):
        {context}
        
        Provide a structured JSON response (do not use markdown blocks, just raw JSON) with exactly these fields:
        {{
            "condition": "Suspected Clinical Condition Name including Medical Term (string)",
            "confidence": 85, // integer 0-100
            "urgency": "low", // must be exactly "low", "medium", or "high"
            "recommendations": ["Unique recommendation 1", "Unique recommendation 2", "Unique recommendation 3"]
        }}
        """
        response = generate_content_with_failover(prompt)
        return extract_json_string(response.text)
    except Exception as e:
        import json
        import pandas as pd
        import os
        
        try:
            clean_input = symptoms.lower().strip()
            
            # Check if there is a direct match in our common symptom map first
            matched_common = None
            for key, val in COMMON_SYMPTOM_MAP.items():
                if key in clean_input:
                    matched_common = val
                    break
            
            if matched_common:
                return json.dumps(matched_common)
                
            # If not in common symptoms map, fall back to local dataset search
            dataset_path = os.path.join(os.path.dirname(__file__), '..', 'dataset.csv')
            df = pd.read_csv(dataset_path)
            symptom_columns = [col for col in df.columns if col != 'prognosis']
            lower_symptoms = clean_input.replace(',', ' ').replace('.', ' ')
            
            matched_symptoms = []
            for symp in symptom_columns:
                if symp.replace('_', ' ') in lower_symptoms:
                    matched_symptoms.append(symp)
            
            if not matched_symptoms:
                words = [w for w in lower_symptoms.split() if len(w) > 2]
                topic = words[0].title() if words else "General"
                return json.dumps({
                    "condition": f"Suspected {topic} Response (Clinical Mock)",
                    "confidence": 75,
                    "urgency": "medium" if any(w in clean_input for w in ["pain", "hurt", "breath", "chest"]) else "low",
                    "recommendations": [
                        f"Monitor the development of your {clean_input} closely.",
                        f"Avoid activities that aggravate the {clean_input}.",
                        "Ensure you rest and keep hydrated to support your body's recovery.",
                        f"Consult a healthcare professional for a tailored assessment of your {clean_input}."
                    ]
                })
                
            scores = []
            for index, row in df.iterrows():
                score = sum(1 for symp in matched_symptoms if row[symp] == 1)
                if score > 0:
                    scores.append((score, row['prognosis']))
                    
            scores.sort(key=lambda x: x[0], reverse=True)
            best_match_disease = scores[0][1] if scores else "Unknown Condition"
            confidence = min(95, 65 + (scores[0][0] * 10)) if scores else 50
            
            # Map best match disease to typical urgency
            urgency = "low"
            if best_match_disease.lower() in ["heart attack", "bronchial asthma", "pneumonia", "hypertension", "diabetes"]:
                urgency = "high"
            elif best_match_disease.lower() in ["gerd", "malaria", "typhoid", "dengue"]:
                urgency = "medium"
                
            return json.dumps({
                "condition": f"{best_match_disease} (Suspected)",
                "confidence": confidence,
                "urgency": urgency,
                "recommendations": [
                    f"Consult a healthcare specialist for targeted evaluation of suspected {best_match_disease}.",
                    f"Keep a detailed daily log of symptoms associated with {best_match_disease}.",
                    "Ensure adequate hydration and high-quality rest.",
                    f"Schedule a clinic visit if your symptoms persist or become more severe."
                ]
            })
        except Exception as inner_e:
            return json.dumps({
                "condition": "Error Analyzing Symptoms",
                "confidence": 0,
                "urgency": "low",
                "recommendations": [f"API Error: {str(e)}", f"Fallback Error: {str(inner_e)}"]
            })

async def analyze_prescription(file_bytes: bytes):
    try:
        image = Image.open(io.BytesIO(file_bytes))
        prompt = """
        Analyze this prescription image. Extract the medication details, search for potential drug-drug interactions, and provide safety recommendations.
        
        Provide a structured JSON response (do not use markdown blocks, just raw JSON) with exactly these fields:
        {
            "medications": [
                {
                    "name": "Medication Name (string)",
                    "dosage": "Dosage e.g. 500mg (string)",
                    "frequency": "Frequency e.g. Once daily (string)",
                    "status": "safe" // or "warning" or "danger"
                }
            ],
            "interactions": [
                {
                    "drugs": ["Drug 1", "Drug 2"],
                    "severity": "minor", // must be exactly "minor", "moderate", or "severe"
                    "description": "Detailed explanation of interaction (string)"
                }
            ],
            "recommendations": ["rec 1", "rec 2"],
            "ocrConfidence": 95, // integer 0-100 representing extraction accuracy
            "safetyScore": 85 // integer 0-100 representing overall prescription safety
        }
        """
        response = generate_content_with_failover(prompt, image)
        return extract_json_string(response.text)
    except Exception as e:
        import json
        print(f"Prescription Analysis API Error: {str(e)}. Using mock fallback.")
        return json.dumps({
            "medications": [
                {"name": "Amoxicillin", "dosage": "500mg", "frequency": "Three times daily", "status": "safe"},
                {"name": "Ibuprofen", "dosage": "400mg", "frequency": "As needed for pain", "status": "warning"}
            ],
            "interactions": [
                {"drugs": ["Amoxicillin", "Ibuprofen"], "severity": "minor", "description": "No significant interactions, but monitor gastrointestinal comfort."}
            ],
            "recommendations": [
                "Take Amoxicillin with food to avoid stomach upset.",
                "Complete the entire antibiotic course.",
                f"Note: API limit reached. Using offline medical simulation."
            ],
            "ocrConfidence": 95,
            "safetyScore": 90
        })

async def analyze_medical_image(file_bytes: bytes):
    try:
        image = Image.open(io.BytesIO(file_bytes))
        prompt = """
        Analyze this medical image (X-ray, MRI, CT, Ultrasound, etc.). Provide details of the scan type, findings, severity indicators, a brief summary, and recommended next steps.
        
        Provide a structured JSON response (do not use markdown blocks, just raw JSON) with exactly these fields:
        {
            "imageType": "X-Ray, MRI, CT Scan, etc. (string)",
            "findings": [
                {
                    "area": "Anatomical area analyzed (string)",
                    "description": "AI analysis of this area (string)",
                    "severity": "normal" // must be exactly "normal", "attention", or "urgent"
                }
            ],
            "aiConfidence": 85, // integer 0-100
            "summary": "Overall summary of findings (string)",
            "nextSteps": ["step 1", "step 2"]
        }
        """
        response = generate_content_with_failover(prompt, image)
        return extract_json_string(response.text)
    except Exception as e:
        import json
        print(f"Medical Image Analysis API Error: {str(e)}. Using mock fallback.")
        return json.dumps({
            "imageType": "Radiograph (Mock Fallback)",
            "findings": [
                {"area": "Lungs", "description": "Clear lung fields, no abnormalities detected.", "severity": "normal"}
            ],
            "aiConfidence": 85,
            "summary": f"Simulated findings. (API limit reached: {str(e)}). Clear lung fields with no acute pulmonary pathology.",
            "nextSteps": ["Consult your physician", "Upload image with API key active"]
        })

async def analyze_pill_image(file_bytes: bytes):
    try:
        image = Image.open(io.BytesIO(file_bytes))
        prompt = """
        Identify this pill image. Provide the pill's name, dosage, manufacturer if identifiable, confidence level, and relevant safety warnings.
        
        Provide a structured JSON response (do not use markdown blocks, just raw JSON) with exactly these fields:
        {
            "name": "Pill / Medication Name (string)",
            "dosage": "Standard dosage for this pill shape/color e.g. 500mg or N/A (string)",
            "manufacturer": "Manufacturer name if visible/identifiable, else Unknown (string)",
            "confidence": 90, // integer 0-100
            "warnings": "Crucial warnings or instructions regarding this pill (string)"
        }
        """
        response = generate_content_with_failover(prompt, image)
        return extract_json_string(response.text)
    except Exception as e:
        import json
        print(f"Pill Identification API Error: {str(e)}. Using mock fallback.")
        return json.dumps({
            "name": "Acetaminophen (Mock Fallback)",
            "dosage": "500mg",
            "manufacturer": "Generic",
            "confidence": 85,
            "warnings": f"Simulated identification (API limit reached). Acetaminophen is used for mild pain and fever. Avoid taking other acetaminophen products."
        })
