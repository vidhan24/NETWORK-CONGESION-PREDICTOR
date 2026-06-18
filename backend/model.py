"""
model.py - ML Model Training Script (Advanced)
Trains RandomForest and LogisticRegression on synthetic network data.
Compares models and automatically selects the best based on F1 Score / Accuracy.
Saves the best model to model.pkl.
"""

import numpy as np
import pandas as pd
from sklearn.ensemble import RandomForestClassifier
from sklearn.linear_model import LogisticRegression
from sklearn.model_selection import train_test_split
from sklearn.metrics import accuracy_score, precision_score, recall_score, f1_score, classification_report
import joblib
import os

def generate_synthetic_data(n_samples=5000, random_state=42):
    """Generate realistic synthetic network traffic dataset with logical congestion rules and noise."""
    np.random.seed(random_state)

    # Generate feature distributions simulating real network conditions
    delay = np.random.uniform(5, 600, n_samples)            # ms
    packet_loss = np.random.uniform(0, 35, n_samples)       # %
    throughput = np.random.uniform(5, 1000, n_samples)      # Mbps
    queue_length = np.random.uniform(0, 1000, n_samples)    # packets in queue
    jitter = np.random.uniform(0, 150, n_samples)           # ms

    # Logical rules for congestion labeling
    # Explicit relation: high delay + high packet loss + low throughput = congestion
    congestion_logic_1 = (delay > 250) & (packet_loss > 12) & (throughput < 150)
    # Heavy load
    congestion_logic_2 = (queue_length > 800) & (throughput < 200)
    # Unstable connection
    congestion_logic_3 = (jitter > 80) & (packet_loss > 8)

    congestion = (congestion_logic_1 | congestion_logic_2 | congestion_logic_3).astype(int)

    # Add realistic edge cases and noise (approx 5% noise)
    noise_mask = np.random.random(n_samples) < 0.05
    congestion[noise_mask] = 1 - congestion[noise_mask]

    df = pd.DataFrame({
        "delay": np.round(delay, 2),
        "packet_loss": np.round(packet_loss, 2),
        "throughput": np.round(throughput, 2),
        "queue_length": np.round(queue_length, 2),
        "jitter": np.round(jitter, 2),
        "congestion": congestion
    })

    return df


def train_and_select_models():
    """Train multiple models, compare them, and save the best."""
    print("=" * 70)
    print("  AI Network Congestion Prediction - Advanced Model Training")
    print("=" * 70)

    # Generate data
    print("\n[1/5] Generating advanced dataset (5000 samples)...")
    df = generate_synthetic_data(n_samples=5000)
    print(f"      Congestion distribution:\n{df['congestion'].value_counts().to_string()}")

    # Split features and target
    X = df[["delay", "packet_loss", "throughput", "queue_length", "jitter"]]
    y = df["congestion"]

    # Train/test split
    print("\n[2/5] Splitting into train/test sets (80/20)...")
    X_train, X_test, y_train, y_test = train_test_split(
        X.values, y.values, test_size=0.2, random_state=42, stratify=y
    )

    # Initialize models
    print("\n[3/5] Defining candidate models...")
    models = {
        "RandomForest": RandomForestClassifier(n_estimators=100, max_depth=12, random_state=42, n_jobs=-1),
        "LogisticRegression": LogisticRegression(max_iter=1000, random_state=42)
    }

    # Train and evaluate
    print("\n[4/5] Training and Evaluating...")
    results = {}

    for name, model in models.items():
        print(f"      -> Training {name}...")
        model.fit(X_train, y_train)
        y_pred = model.predict(X_test)
        
        acc = accuracy_score(y_test, y_pred)
        prec = precision_score(y_test, y_pred, zero_division=0)
        rec = recall_score(y_test, y_pred, zero_division=0)
        f1 = f1_score(y_test, y_pred, zero_division=0)
        
        results[name] = {
            "model": model,
            "accuracy": acc,
            "precision": prec,
            "recall": rec,
            "f1": f1
        }
        
        print(f"         {name} | Acc: {acc:.4f} | Prec: {prec:.4f} | Rec: {rec:.4f} | F1: {f1:.4f}")

    # Select best model based on Accuracy (F1 or Accuracy are good indicators here)
    best_model_name = max(results.keys(), key=lambda k: results[k]["accuracy"])
    best_model = results[best_model_name]["model"]
    best_metrics = results[best_model_name]

    print(f"\n[5/5] Best Model Selected: **{best_model_name}**")
    print(f"      Accuracy  : {best_metrics['accuracy'] * 100:.2f}%")
    print(f"      Precision : {best_metrics['precision'] * 100:.2f}%")
    print(f"      Recall    : {best_metrics['recall'] * 100:.2f}%")

    if best_model_name == "RandomForest":
        print("\n  Feature Importances:")
        features = ["delay", "packet_loss", "throughput", "queue_length", "jitter"]
        for feat, imp in sorted(zip(features, best_model.feature_importances_), key=lambda x: -x[1]):
            bar = "█" * int(imp * 40)
            print(f"  {feat:<15} {imp:.4f}  {bar}")

    # Save best model
    model_path = os.path.join(os.path.dirname(__file__), "model.pkl")
    joblib.dump(best_model, model_path)
    print(f"\n  💾 Best model ({best_model_name}) saved to: {model_path}")
    print("=" * 70)

if __name__ == "__main__":
    train_and_select_models()
