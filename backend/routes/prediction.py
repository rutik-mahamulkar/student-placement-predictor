import json
from flask import Blueprint, request, jsonify
from flask_jwt_extended import jwt_required, get_jwt_identity
from extensions import db
from models import User, Prediction
from ml.predict import run_prediction

prediction_bp = Blueprint("prediction", __name__)


def _get_current_user():
    return User.query.get(int(get_jwt_identity()))


@prediction_bp.route("/predict", methods=["POST"])
@jwt_required()
def predict():
    user = _get_current_user()
    if not user:
        return jsonify({"error": "User not found"}), 404

    data = request.get_json(silent=True) or {}

    details = user.details
    required_fields = ["cgpa", "internships", "projects", "certifications",
                        "communication_score", "aptitude_score", "attendance"]

    input_data = {}
    missing = []
    for field in required_fields:
        val = data.get(field) if data.get(field) is not None else (
            getattr(details, field, None) if details else None
        )
        if val is None:
            missing.append(field)
        else:
            input_data[field] = val

    skills_raw = data.get("skills") or (details.skills if details else "")
    skills_list = [s for s in (skills_raw.split(",") if isinstance(skills_raw, str) else skills_raw) if s.strip()]
    input_data["skill_count"] = len(skills_list)

    if missing:
        return jsonify({"error": "Missing required fields", "fields": missing}), 422

    result = run_prediction(input_data)

    pred_record = Prediction(
        student_id=user.id,
        prediction=result["prediction"],
        probability=result["rf_probability"],
        lr_probability=result["lr_probability"],
        rf_probability=result["rf_probability"],
        dt_probability=result["dt_probability"],
        recommendations=json.dumps(result["recommendations"]),
        input_snapshot=json.dumps(input_data),
    )
    db.session.add(pred_record)
    db.session.commit()

    return jsonify({
        "prediction": result["prediction"],
        "probability": result["rf_probability"],
        "lr_probability": result["lr_probability"],
        "rf_probability": result["rf_probability"],
        "dt_probability": result["dt_probability"],
        "recommendations": result["recommendations"],
        "record_id": pred_record.id,
    }), 200


@prediction_bp.route("/predictions", methods=["GET"])
@jwt_required()
def get_predictions():
    user = _get_current_user()
    if not user:
        return jsonify({"error": "User not found"}), 404

    records = (
        Prediction.query
        .filter_by(student_id=user.id)
        .order_by(Prediction.created_at.desc())
        .all()
    )
    return jsonify([r.to_dict() for r in records]), 200
