import os
import json
import joblib
import numpy as np
import pandas as pd
from datetime import datetime
from sklearn.model_selection import train_test_split
from sklearn.preprocessing import StandardScaler
from sklearn.linear_model import LogisticRegression
from sklearn.tree import DecisionTreeClassifier
from sklearn.ensemble import RandomForestClassifier
from sklearn.metrics import accuracy_score, classification_report

FEATURES = [
    "cgpa", "internships", "projects", "certifications",
    "communication_score", "aptitude_score", "attendance", "skill_count",
]
TARGET = "placed"
DATA_PATH = os.path.join(os.path.dirname(__file__), "placement_data.csv")
MODEL_DIR = os.path.dirname(__file__)


def train():
    if not os.path.exists(DATA_PATH):
        print("Dataset not found. Generating synthetic data first...")
        import subprocess, sys
        subprocess.run([sys.executable, os.path.join(MODEL_DIR, "generate_dataset.py")], check=True)

    df = pd.read_csv(DATA_PATH)
    df.dropna(subset=FEATURES + [TARGET], inplace=True)

    X = df[FEATURES].values
    y = df[TARGET].values

    X_train, X_test, y_train, y_test = train_test_split(
        X, y, test_size=0.2, random_state=42, stratify=y
    )

    scaler = StandardScaler()
    X_train_s = scaler.fit_transform(X_train)
    X_test_s = scaler.transform(X_test)

    models = {
        "logistic_regression": LogisticRegression(max_iter=1000, random_state=42),
        "decision_tree": DecisionTreeClassifier(max_depth=8, random_state=42),
        "random_forest": RandomForestClassifier(n_estimators=200, max_depth=10, random_state=42),
    }

    results = {}
    trained = {}
    for name, clf in models.items():
        Xtr = X_train_s if name == "logistic_regression" else X_train
        Xte = X_test_s if name == "logistic_regression" else X_test
        clf.fit(Xtr, y_train)
        preds = clf.predict(Xte)
        acc = accuracy_score(y_test, preds)
        results[name] = acc
        trained[name] = clf
        print(f"\n{name.upper()} — Accuracy: {acc:.4f}")
        print(classification_report(y_test, preds, target_names=["Not Placed", "Placed"]))

    best_name = max(results, key=results.get)
    print(f"\n✅ Best model: {best_name} ({results[best_name]:.4f})")

    bundle = {
        "best_model_name": best_name,
        "best_model": trained[best_name],
        "logistic_regression": trained["logistic_regression"],
        "decision_tree": trained["decision_tree"],
        "random_forest": trained["random_forest"],
        "scaler": scaler,
        "features": FEATURES,
        "accuracies": results,
        "trained_at": datetime.utcnow().isoformat(),
        "dataset_size": len(df),
    }

    model_path = os.path.join(MODEL_DIR, "model.pkl")
    joblib.dump(bundle, model_path)
    print(f"Model bundle saved to {model_path}")

    meta = {
        "best_model": best_name,
        "accuracies": {k: round(v, 4) for k, v in results.items()},
        "trained_at": bundle["trained_at"],
        "dataset_size": bundle["dataset_size"],
        "features": FEATURES,
    }
    with open(os.path.join(MODEL_DIR, "model_meta.json"), "w") as f:
        json.dump(meta, f, indent=2)

    return bundle


if __name__ == "__main__":
    train()
