import os
import joblib
import numpy as np

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field


# ==========================================
# CONFIGURATION
# ==========================================

MODEL_PATH = os.path.join("model", "examiq_model.pkl")


# ==========================================
# LOAD MODEL
# ==========================================

if not os.path.exists(MODEL_PATH):
    raise RuntimeError(
        "Model not found. Run: python train_model.py"
    )

model = joblib.load(MODEL_PATH)


# ==========================================
# FASTAPI APP
# ==========================================

app = FastAPI(
    title="ExamIQ API",
    description="Academic performance prediction demonstration API",
    version="1.0.0",
)


# ==========================================
# CORS
# ==========================================


app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://localhost:3000",
        "https://exam-iq-sigma.vercel.app",
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)



# ==========================================
# INPUT VALIDATION
# ==========================================

class StudentData(BaseModel):

    internal: float = Field(ge=0, le=25)
    assignment: float = Field(ge=0, le=15)
    quiz: float = Field(ge=0, le=10)
    attendance: float = Field(ge=0, le=100)


# ==========================================
# HEALTH CHECK
# ==========================================

@app.get("/")
def home():
    return {
        "message": "Welcome to ExamIQ API",
        "status": "running",
        "model_type": "synthetic_demo",
        "real_world_accuracy_verified": False,
    }


@app.get("/health")
def health():
    return {
        "status": "healthy",
        "model_loaded": True,
    }


# ==========================================
# PREDICTION ENDPOINT
# ==========================================

@app.post("/predict")
def predict(data: StudentData):

    try:
        features = np.array([[
            data.internal,
            data.assignment,
            data.quiz,
            data.attendance,
        ]])

        prediction = float(model.predict(features)[0])

        prediction = float(np.clip(prediction, 0, 50))

        internal_total = (
            data.internal
            + data.assignment
            + data.quiz
        )

        estimated_total = internal_total + prediction

        return {
            "internal_marks": round(internal_total, 2),
            "estimated_final_marks": round(prediction, 2),
            "estimated_total": round(estimated_total, 2),
            "attendance": data.attendance,
            "attendance_eligible": data.attendance >= 75,
            "model_type": "synthetic_demo",
            "is_real_world_prediction": False,
            "warning": (
                "Demonstration only. This model was trained "
                "on synthetic data and is not validated "
                "for real exam predictions."
            ),
        }

    except Exception as error:
        raise HTTPException(
            status_code=500,
            detail=str(error),
        )