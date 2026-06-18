# 🛜 NetGuard AI — Network Congestion Prediction System

A full-stack AI-powered web application that predicts network congestion in real-time using a **RandomForest ML model** and displays live metrics on an interactive dashboard.

---

## 📁 Project Structure

```
network-congestion-ai/
├── backend/
│   ├── main.py          ← FastAPI server (REST API)
│   ├── model.py         ← ML training script
│   ├── utils.py         ← Helper functions
│   ├── model.pkl        ← Trained model (auto-generated)
│   └── requirements.txt ← Python dependencies
└── frontend/
    ├── index.html
    ├── vite.config.js
    ├── tailwind.config.js
    ├── package.json
    └── src/
        ├── App.jsx
        ├── main.jsx
        ├── index.css
        ├── api/
        │   └── networkApi.js      ← Axios API client
        ├── hooks/
        │   └── useSimulation.js   ← Real-time polling hook
        ├── components/
        │   ├── Navbar.jsx
        │   ├── MetricCard.jsx
        │   ├── NetworkForm.jsx
        │   ├── PredictionResult.jsx
        │   ├── LiveChart.jsx
        │   └── RouteVisualizer.jsx
        └── pages/
            └── Dashboard.jsx
```

---

## 🚀 Setup & Run (Step-by-Step)

### Prerequisites
- Python 3.9+ installed
- Node.js 18+ installed
- pip available in PATH

---

### Step 1 — Install Python Dependencies

```bash
cd backend
pip install -r requirements.txt
```

### Step 2 — Train the ML Model

```bash
cd backend
python model.py
```

You should see output like:
```
✅ Accuracy: 97.xx%
💾 Model saved to: .../model.pkl
```

### Step 3 — Start the FastAPI Backend

```bash
cd backend
uvicorn main:app --host 0.0.0.0 --port 8000 --reload
```

API will be live at: http://localhost:8000  
Swagger docs at:    http://localhost:8000/docs

### Step 4 — Install Frontend Dependencies

```bash
cd frontend
npm install
```

### Step 5 — Start the React Frontend

```bash
cd frontend
npm run dev
```

App will be live at: **http://localhost:5173**

---

## 🔌 API Endpoints

| Method | Endpoint    | Description                                 |
|--------|-------------|---------------------------------------------|
| GET    | `/`         | Health + info                               |
| GET    | `/health`   | Model load status                           |
| POST   | `/predict`  | Predict congestion from network parameters  |
| GET    | `/simulate` | Get one live simulated network snapshot     |
| GET    | `/history`  | Get historical batch for chart seeding      |

### POST `/predict` — Example

**Request:**
```json
{
  "delay": 320,
  "packet_loss": 18,
  "throughput": 60,
  "queue_length": 850,
  "jitter": 72
}
```

**Response:**
```json
{
  "congestion": 1,
  "confidence": 97.5,
  "suggested_route": "Path B (Alternate Route)",
  "severity": "Critical",
  "probabilities": {
    "no_congestion": 2.5,
    "congestion": 97.5
  }
}
```

---

## 🧠 ML Model Details

| Property         | Value                     |
|------------------|---------------------------|
| Algorithm        | RandomForestClassifier    |
| Estimators       | 100 trees                 |
| Max Depth        | 10                        |
| Dataset Size     | 3,000 synthetic samples   |
| Train/Test Split | 80% / 20%                 |
| Typical Accuracy | ~97%                      |

### Congestion Rules (used to label synthetic data)
- `delay > 200ms AND packet_loss > 10%` → Congested
- `queue_length > 700 AND throughput < 100 Mbps` → Congested
- `jitter > 50ms AND delay > 150ms AND packet_loss > 5%` → Congested
- Otherwise → Clear

---

## 🎨 Features

- ✅ Real-time dashboard updating every **2 seconds**
- ✅ ML prediction with **confidence score** and **severity rating**
- ✅ **3-path routing topology** visualizer (Path A / B / C)
- ✅ Live **Recharts** multi-line graph with congestion event markers
- ✅ Session **congestion log** table with color-coded rows
- ✅ Preset buttons: **"Clear"** and **"Congested"** for quick demos
- ✅ Glassmorphism dark UI with smooth animations
- ✅ Responsive layout (mobile + desktop)

---

## 🧪 Demo Tips (for Viva)

1. Click **"🔴 Congested"** preset → hit Predict → shows red congestion alert + Path B routing
2. Click **"✅ Clear"** preset → hit Predict → shows green clear status + Path A routing
3. The live chart auto-updates every 2s — red vertical bands = congestion events
4. The congestion log table turns red for congested rows
5. Open http://localhost:8000/docs for interactive API demo

---

## 🛠️ Tech Stack

| Layer      | Technology                            |
|------------|---------------------------------------|
| Frontend   | React 18 + Vite + Tailwind CSS        |
| Charts     | Recharts                              |
| HTTP       | Axios                                 |
| Backend    | FastAPI + Uvicorn                     |
| ML Model   | scikit-learn RandomForestClassifier   |
| Persistence| joblib (model.pkl)                    |
