import numpy as np
import pandas as pd
from sklearn.model_selection import train_test_split
from sklearn.metrics import confusion_matrix
import matplotlib.pyplot as plt
import seaborn as sns
import joblib
import os
import sys

sys.path.append(os.path.dirname(__file__))
from model import generate_synthetic_data

def generate_cm():
    df = generate_synthetic_data(n_samples=5000)
    X = df[["delay", "packet_loss", "throughput", "queue_length", "jitter"]]
    y = df["congestion"]
    
    X_train, X_test, y_train, y_test = train_test_split(
        X.values, y.values, test_size=0.2, random_state=42, stratify=y
    )
    
    model_path = os.path.join(os.path.dirname(__file__), "model.pkl")
    if not os.path.exists(model_path):
        from model import train_and_select_models
        train_and_select_models()
        
    model = joblib.load(model_path)
    y_pred = model.predict(X_test)
    
    cm = confusion_matrix(y_test, y_pred)
    
    plt.figure(figsize=(8, 6))
    ax = sns.heatmap(cm, annot=True, fmt="d", cmap="Blues", 
                     xticklabels=["Clear (0)", "Congested (1)"], 
                     yticklabels=["Clear (0)", "Congested (1)"],
                     annot_kws={"size": 16})
    plt.title("Confusion Matrix - RandomForest Classifier", fontsize=15)
    plt.xlabel("Predicted Label", fontsize=12)
    plt.ylabel("True Label", fontsize=12)
    
    # Save to artifacts directory
    output_dir = r"C:\Users\vidhan dwivedi\.gemini\antigravity\brain\049a6349-dbfb-46f9-a623-c0cccc611f5b\artifacts"
    os.makedirs(output_dir, exist_ok=True)
    out_path = os.path.join(output_dir, "confusion_matrix.png")
    
    plt.tight_layout()
    plt.savefig(out_path, dpi=300)
    print(f"Saved confusion matrix to {out_path}")

if __name__ == "__main__":
    generate_cm()
