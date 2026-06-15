from flask import Blueprint, jsonify, request
from flask_jwt_extended import jwt_required, get_jwt_identity
from models import User
from ml.job_matcher import match_jobs

jobs_bp = Blueprint("jobs", __name__)


def _get_current_user():
    return User.query.get(int(get_jwt_identity()))


@jobs_bp.route("/job-match", methods=["GET"])
@jwt_required()
def job_match():
    user = _get_current_user()
    if not user:
        return jsonify({"error": "User not found"}), 404

    student_skills = []
    if user.details and user.details.skills:
        student_skills = [s.strip() for s in user.details.skills.split(",") if s.strip()]

    if user.resume and user.resume.extracted_skills:
        resume_skills = [s.strip() for s in user.resume.extracted_skills.split(",") if s.strip()]
        student_skills = list(set(student_skills + resume_skills))

    if not student_skills:
        return jsonify({"error": "No skills found. Please update your profile with skills first."}), 422

    results = match_jobs(student_skills)

    return jsonify({
        "student_skills": student_skills,
        "total_roles": len(results),
        "eligible_roles": sum(1 for r in results if r["eligible"]),
        "matches": results,
    }), 200


@jobs_bp.route("/job-match", methods=["POST"])
@jwt_required()
def job_match_custom():
    data = request.get_json(silent=True) or {}
    skills = data.get("skills", [])

    if not skills:
        return jsonify({"error": "skills list is required"}), 400

    results = match_jobs(skills)
    return jsonify({
        "student_skills": skills,
        "total_roles": len(results),
        "eligible_roles": sum(1 for r in results if r["eligible"]),
        "matches": results,
    }), 200
