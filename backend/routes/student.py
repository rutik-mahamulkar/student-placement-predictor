from flask import Blueprint, request, jsonify
from flask_jwt_extended import jwt_required, get_jwt_identity, get_jwt
from extensions import db
from models import User, StudentDetails

student_bp = Blueprint("student", __name__)


def _get_current_user():
    uid = get_jwt_identity()
    return User.query.get(int(uid))


@student_bp.route("/profile", methods=["GET"])
@jwt_required()
def get_profile():
    user = _get_current_user()
    if not user:
        return jsonify({"error": "User not found"}), 404

    profile = user.to_dict()
    if user.details:
        profile["details"] = user.details.to_dict()
    if user.resume:
        profile["resume"] = user.resume.to_dict()
    return jsonify(profile), 200


@student_bp.route("/profile", methods=["PUT"])
@jwt_required()
def update_profile():
    user = _get_current_user()
    if not user:
        return jsonify({"error": "User not found"}), 404

    data = request.get_json(silent=True) or {}

    if "name" in data:
        user.name = data["name"].strip()

    details = user.details or StudentDetails(student_id=user.id)

    field_map = {
        "cgpa": (float, 0.0, 10.0),
        "internships": (int, 0, None),
        "projects": (int, 0, None),
        "certifications": (int, 0, None),
        "communication_score": (float, 0.0, 10.0),
        "aptitude_score": (float, 0.0, 100.0),
        "attendance": (float, 0.0, 100.0),
    }

    errors = {}
    for field, (cast, lo, hi) in field_map.items():
        if field in data:
            try:
                val = cast(data[field])
                if lo is not None and val < lo:
                    errors[field] = f"Must be >= {lo}"
                elif hi is not None and val > hi:
                    errors[field] = f"Must be <= {hi}"
                else:
                    setattr(details, field, val)
            except (ValueError, TypeError):
                errors[field] = "Invalid type"

    if errors:
        return jsonify({"error": "Validation failed", "fields": errors}), 422

    for field in ["department", "contact"]:
        if field in data:
            setattr(details, field, str(data[field]).strip())

    if "graduation_year" in data:
        try:
            yr = int(data["graduation_year"])
            if not (2000 <= yr <= 2099):
                return jsonify({"error": "graduation_year must be between 2000 and 2099"}), 422
            details.graduation_year = yr
        except (ValueError, TypeError):
            return jsonify({"error": "graduation_year must be an integer"}), 400

    if "skills" in data:
        skills = data["skills"]
        if isinstance(skills, list):
            if len(skills) > 50:
                return jsonify({"error": "Maximum 50 skills allowed"}), 422
            details.skills = ",".join(s.strip() for s in skills if s.strip())
        else:
            details.skills = str(skills).strip()

    if not details.id:
        db.session.add(details)

    db.session.commit()
    return jsonify({"message": "Profile updated", "details": details.to_dict()}), 200


@student_bp.route("/student-details", methods=["POST"])
@jwt_required()
def save_student_details():
    return update_profile()
