import os
import joblib
import numpy as np

MODEL_PATH = os.path.join(os.path.dirname(__file__), "model.pkl")

_bundle = None


def _load_bundle():
    global _bundle
    if _bundle is None:
        if not os.path.exists(MODEL_PATH):
            from ml.train_model import train
            _bundle = train()
        else:
            _bundle = joblib.load(MODEL_PATH)
    return _bundle


FEATURES = [
    "cgpa", "internships", "projects", "certifications",
    "communication_score", "aptitude_score", "attendance", "skill_count",
]

THRESHOLDS = {
    "cgpa": 7.0,
    "internships": 1,
    "projects": 2,
    "certifications": 2,
    "communication_score": 7.0,
    "aptitude_score": 60.0,
    "attendance": 75.0,
    "skill_count": 5,
}

MESSAGES = {
    "cgpa": "Improve your CGPA — aim for 7.0 or above.",
    "internships": "Complete at least 1 internship to boost placement chances.",
    "projects": "Build at least 2 projects to demonstrate practical skills.",
    "certifications": "Earn 2+ certifications in your domain.",
    "communication_score": "Work on communication skills — join clubs or practice presentations.",
    "aptitude_score": "Practice aptitude tests to score above 60.",
    "attendance": "Maintain attendance above 75% to stay eligible.",
    "skill_count": "Add more relevant technical skills to your profile.",
}


def run_prediction(input_data: dict) -> dict:
    bundle = _load_bundle()
    scaler = bundle["scaler"]
    lr = bundle["logistic_regression"]
    dt = bundle["decision_tree"]
    rf = bundle["random_forest"]

    row = np.array([[input_data.get(f, 0) for f in FEATURES]], dtype=float)
    row_scaled = scaler.transform(row)

    lr_prob = float(lr.predict_proba(row_scaled)[0][1]) * 100
    dt_prob = float(dt.predict_proba(row)[0][1]) * 100
    rf_prob = float(rf.predict_proba(row)[0][1]) * 100

    prediction = "Placed" if rf_prob >= 50 else "Not Placed"

    recommendations = []
    for feat, threshold in THRESHOLDS.items():
        val = input_data.get(feat, 0)
        if val < threshold:
            recommendations.append(MESSAGES[feat])

    if prediction == "Not Placed" and not recommendations:
        recommendations.append("Focus on improving your overall academic and skill profile.")

    return {
        "prediction": prediction,
        "lr_probability": round(lr_prob, 2),
        "dt_probability": round(dt_prob, 2),
        "rf_probability": round(rf_prob, 2),
        "recommendations": recommendations,
    }
