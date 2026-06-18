"""
main.py — FastAPI entry point for the Network Congestion Prediction API

This file sets up all the API routes. The frontend calls these endpoints
to get predictions, live simulated data, and session analytics.

To start the server:
    uvicorn main:app --reload --port 8000
"""

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field
import joblib
import numpy as np
import os
import sys

from utils import generate_live_network_data, generate_historical_window, format_prediction_response

# ── App setup ──────────────────────────────────────────────────────────────
app = FastAPI(
    title="Network Congestion Prediction API",
    description="AI-powered network congestion prediction and smart routing — Developed by Vidhan Dwivedi",
    version="2.0.0",
)

# allow the React frontend (running on localhost:5173) to call this API
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ── Load trained ML model ──────────────────────────────────────────────────
MODEL_PATH = os.path.join(os.path.dirname(__file__), "model.pkl")

def load_model():
    # if the model file isn't there, training hasn't been run yet
    if not os.path.exists(MODEL_PATH):
        print(f"[ERROR] model.pkl not found at {MODEL_PATH}")
        print("[INFO]  Run: python model.py  to train and save the model first.")
        sys.exit(1)
    return joblib.load(MODEL_PATH)

model = load_model()
print(f"[INFO] Model loaded from {MODEL_PATH}")

# ── In-memory session history ──────────────────────────────────────────────
# stores snapshots from the live simulation so /metrics can compute averages
session_history = []
MAX_SESSION_SIZE = 1000  # cap at 1000 to avoid memory growing too large

# ── Input schema ───────────────────────────────────────────────────────────
class NetworkInput(BaseModel):
    delay:        float = Field(..., ge=0, le=1000, description="Network delay in milliseconds")
    packet_loss:  float = Field(..., ge=0, le=100,  description="Packet loss percentage")
    throughput:   float = Field(..., ge=0,           description="Throughput in Mbps")
    queue_length: float = Field(..., ge=0,           description="Current queue length (packets)")
    jitter:       float = Field(..., ge=0,           description="Jitter in milliseconds")

# ── Routes ─────────────────────────────────────────────────────────────────

@app.get("/", tags=["Health"])
def root():
    # basic health check — useful to confirm the server is up
    return {
        "status": "online",
        "message": "Network Congestion Prediction API is running",
        "developer": "Vidhan Dwivedi",
        "endpoints": ["/predict", "/simulate", "/history", "/metrics", "/docs"],
    }


@app.get("/health", tags=["Health"])
def health_check():
    return {"status": "healthy", "model_loaded": model is not None}


@app.post("/predict", tags=["Prediction"])
def predict_congestion(data: NetworkInput):
    """
    Main prediction endpoint — takes network parameters and returns:
    - whether the network is congested (0 or 1)
    - probability score (0 to 1)
    - severity level (Low / Medium / High)
    - suggested routing path
    - before/after metrics showing the simulated improvement
    """
    try:
        # pack the input into the shape the model expects
        features = np.array([[
            data.delay,
            data.packet_loss,
            data.throughput,
            data.queue_length,
            data.jitter,
        ]])

        congestion    = int(model.predict(features)[0])
        probabilities = model.predict_proba(features)[0].tolist()
        probability   = probabilities[1]  # index 1 = probability of being congested

        current_metrics = {
            "delay":       data.delay,
            "packet_loss": data.packet_loss,
            "throughput":  data.throughput,
        }

        return format_prediction_response(congestion, probability, current_metrics)

    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Prediction failed: {str(e)}")


@app.get("/simulate", tags=["Simulation"])
def simulate_network():
    """
    Returns a single snapshot of simulated live network data.
    The frontend polls this every 2 seconds to keep the chart updating.
    """
    global session_history

    data = generate_live_network_data()

    # run the model on the simulated data too so the chart can show congestion flags
    features = np.array([[
        data["delay"],
        data["packet_loss"],
        data["throughput"],
        data["queue_length"],
        data["jitter"],
    ]])
    congestion    = int(model.predict(features)[0])
    probabilities = model.predict_proba(features)[0].tolist()
    probability   = probabilities[1]

    current_metrics = {
        "delay":       data["delay"],
        "packet_loss": data["packet_loss"],
        "throughput":  data["throughput"],
    }
    prediction = format_prediction_response(congestion, probability, current_metrics)
    snapshot   = {**data, **prediction}

    # save this snapshot to session history for the analytics endpoint
    session_history.append(snapshot)
    if len(session_history) > MAX_SESSION_SIZE:
        session_history.pop(0)

    return snapshot


@app.get("/history", tags=["Simulation"])
def get_history(window: int = 20):
    """
    Returns a batch of historical snapshots — used to pre-populate the chart
    when the page first loads so it doesn't start empty.
    """
    global session_history

    if window < 1 or window > 100:
        raise HTTPException(status_code=400, detail="Window must be between 1 and 100")

    history = generate_historical_window(window_size=window)
    results = []

    for entry in history:
        features = np.array([[
            entry["delay"],
            entry["packet_loss"],
            entry["throughput"],
            entry["queue_length"],
            entry["jitter"],
        ]])
        congestion    = int(model.predict(features)[0])
        probabilities = model.predict_proba(features)[0].tolist()
        probability   = probabilities[1]

        current_metrics = {
            "delay":       entry["delay"],
            "packet_loss": entry["packet_loss"],
            "throughput":  entry["throughput"],
        }
        pred     = format_prediction_response(congestion, probability, current_metrics)
        snapshot = {**entry, **pred}
        results.append(snapshot)

        session_history.append(snapshot)
        if len(session_history) > MAX_SESSION_SIZE:
            session_history.pop(0)

    return {"data": results, "count": len(results)}


@app.get("/metrics", tags=["Analytics"])
def get_metrics():
    """
    Computes simple averages from the in-memory session data.
    These are shown in the "Session Analytics" section of the dashboard.
    """
    global session_history

    if not session_history:
        # return zeros if no data has been collected yet
        return {
            "avg_delay":        0,
            "avg_packet_loss":  0,
            "avg_throughput":   0,
            "congestion_rate":  0,
        }

    n = len(session_history)
    avg_delay      = sum(d["delay"]       for d in session_history) / n
    avg_loss       = sum(d["packet_loss"] for d in session_history) / n
    avg_throughput = sum(d["throughput"]  for d in session_history) / n

    # what fraction of all snapshots were classified as congested
    congestion_count = sum(1 for d in session_history if d["congestion"] == 1)

    return {
        "avg_delay":       round(avg_delay,      2),
        "avg_packet_loss": round(avg_loss,        2),
        "avg_throughput":  round(avg_throughput,  2),
        "congestion_rate": round(congestion_count / n, 4),
    }
