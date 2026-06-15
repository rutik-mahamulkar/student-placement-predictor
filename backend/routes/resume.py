import os
import uuid
from flask import Blueprint, request, jsonify, current_app
from flask_jwt_extended import jwt_required, get_jwt_identity
from werkzeug.utils import secure_filename
from extensions import db
from models import User, Resume
from ml.resume_analyzer import extract_skills

resume_bp = Blueprint("resume", __name__)

ALLOWED = {"pdf", "docx"}


def _allowed(filename):
    return "." in filename and filename.rsplit(".", 1)[1].lower() in ALLOWED


def _get_current_user():
    return User.query.get(int(get_jwt_identity()))


@resume_bp.route("/upload-resume", methods=["POST"])
@jwt_required()
def upload_resume():
    user = _get_current_user()
    if not user:
        return jsonify({"error": "User not found"}), 404

    if "resume" not in request.files:
        return jsonify({"error": "No file provided"}), 400

    file = request.files["resume"]
    if file.filename == "":
        return jsonify({"error": "No file selected"}), 400

    if not _allowed(file.filename):
        return jsonify({"error": "Only PDF and DOCX files are allowed"}), 415

    file.seek(0, 2)
    size = file.tell()
    file.seek(0)
    if size > current_app.config["MAX_CONTENT_LENGTH"]:
        return jsonify({"error": "File exceeds 5 MB limit"}), 413

    ext = file.filename.rsplit(".", 1)[1].lower()
    unique_name = f"{user.id}_{uuid.uuid4().hex}.{ext}"
    save_path = os.path.join(current_app.config["UPLOAD_FOLDER"], unique_name)
    os.makedirs(os.path.dirname(save_path), exist_ok=True)
    file.save(save_path)

    extracted = extract_skills(save_path)

    resume = user.resume or Resume(student_id=user.id)
    if resume.file_path and os.path.exists(resume.file_path) and resume.file_path != save_path:
        try:
            os.remove(resume.file_path)
        except OSError:
            pass

    resume.file_path = save_path
    resume.original_filename = secure_filename(file.filename)
    resume.extracted_skills = ",".join(extracted)

    if not resume.id:
        db.session.add(resume)
    db.session.commit()

    return jsonify({
        "message": "Resume uploaded successfully",
        "extracted_skills": extracted,
        "resume": resume.to_dict(),
    }), 200


@resume_bp.route("/resume", methods=["GET"])
@jwt_required()
def get_resume():
    user = _get_current_user()
    if not user or not user.resume:
        return jsonify({"error": "No resume found"}), 404
    return jsonify(user.resume.to_dict()), 200


@resume_bp.route("/skill-gap", methods=["GET"])
@jwt_required()
def skill_gap():
    user = _get_current_user()
    if not user:
        return jsonify({"error": "User not found"}), 404

    required_skills = [
        "python", "sql", "machine learning", "data analysis",
        "communication", "problem solving", "git", "react",
        "javascript", "aws", "docker", "linux",
    ]

    student_skills = []
    if user.details and user.details.skills:
        student_skills = [s.strip().lower() for s in user.details.skills.split(",") if s.strip()]
    if user.resume and user.resume.extracted_skills:
        resume_skills = [s.strip().lower() for s in user.resume.extracted_skills.split(",") if s.strip()]
        student_skills = list(set(student_skills + resume_skills))

    present = [s for s in required_skills if s in student_skills]
    missing = [s for s in required_skills if s not in student_skills]

    recommendations = [f"Learn {s.title()}" for s in missing[:5]]

    return jsonify({
        "current_skills": student_skills,
        "required_skills": required_skills,
        "present_skills": present,
        "missing_skills": missing,
        "recommendations": recommendations,
        "match_percentage": round(len(present) / len(required_skills) * 100, 1),
    }), 200
