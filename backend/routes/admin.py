import csv
import io
from datetime import datetime
from flask import Blueprint, request, jsonify, make_response
from flask_jwt_extended import jwt_required, get_jwt
from extensions import db
from models import User, StudentDetails, Prediction

admin_bp = Blueprint("admin", __name__)


def _require_admin():
    claims = get_jwt()
    if claims.get("role") != "admin":
        return False
    return True


@admin_bp.route("/students", methods=["GET"])
@jwt_required()
def list_students():
    if not _require_admin():
        return jsonify({"error": "Admin access required"}), 403

    page = int(request.args.get("page", 1))
    per_page = min(int(request.args.get("per_page", 20)), 100)
    search = request.args.get("search", "").strip()

    query = User.query.filter_by(role="student")
    if search:
        like = f"%{search}%"
        query = query.filter(
            db.or_(User.name.ilike(like), User.email.ilike(like))
        )

    paginated = query.order_by(User.created_at.desc()).paginate(
        page=page, per_page=per_page, error_out=False
    )

    students = []
    for u in paginated.items:
        s = u.to_dict()
        if u.details:
            s["details"] = u.details.to_dict()
        s["prediction_count"] = len(u.predictions)
        latest = (
            Prediction.query
            .filter_by(student_id=u.id)
            .order_by(Prediction.created_at.desc())
            .first()
        )
        s["latest_prediction"] = latest.to_dict() if latest else None
        students.append(s)

    return jsonify({
        "students": students,
        "total": paginated.total,
        "page": page,
        "pages": paginated.pages,
        "per_page": per_page,
    }), 200


@admin_bp.route("/student/<int:student_id>", methods=["DELETE"])
@jwt_required()
def delete_student(student_id):
    if not _require_admin():
        return jsonify({"error": "Admin access required"}), 403

    user = User.query.get(student_id)
    if not user or user.role != "student":
        return jsonify({"error": "Student not found"}), 404

    db.session.delete(user)
    db.session.commit()
    return jsonify({"message": "Student deleted"}), 200


@admin_bp.route("/student/<int:student_id>/toggle", methods=["PUT"])
@jwt_required()
def toggle_student(student_id):
    if not _require_admin():
        return jsonify({"error": "Admin access required"}), 403

    user = User.query.get(student_id)
    if not user or user.role != "student":
        return jsonify({"error": "Student not found"}), 404

    user.is_active = not user.is_active
    db.session.commit()
    status = "activated" if user.is_active else "deactivated"
    return jsonify({"message": f"Student {status}", "is_active": user.is_active}), 200


@admin_bp.route("/analytics", methods=["GET"])
@jwt_required()
def analytics():
    if not _require_admin():
        return jsonify({"error": "Admin access required"}), 403

    total_students = User.query.filter_by(role="student").count()
    total_predictions = Prediction.query.count()

    placed = Prediction.query.filter_by(prediction="Placed").count()
    not_placed = Prediction.query.filter_by(prediction="Not Placed").count()
    placement_rate = round((placed / total_predictions * 100) if total_predictions else 0, 2)

    from sqlalchemy import func
    avg_cgpa_row = db.session.query(func.avg(StudentDetails.cgpa)).scalar()
    avg_cgpa = round(float(avg_cgpa_row), 2) if avg_cgpa_row else 0.0

    dept_rows = (
        db.session.query(StudentDetails.department, func.count(StudentDetails.id))
        .group_by(StudentDetails.department)
        .all()
    )
    dept_distribution = {row[0] or "Unknown": row[1] for row in dept_rows}

    from sqlalchemy import extract
    monthly_rows = (
        db.session.query(
            extract("year", Prediction.created_at).label("yr"),
            extract("month", Prediction.created_at).label("mo"),
            func.count(Prediction.id).label("cnt"),
            func.sum(db.case(
                (Prediction.prediction == "Placed", 1),
                else_=0
            )).label("placed_cnt"),
        )
        .group_by("yr", "mo")
        .order_by("yr", "mo")
        .limit(12)
        .all()
    )
    monthly_trends = [
        {
            "year": int(r.yr),
            "month": int(r.mo),
            "total": r.cnt,
            "placed": int(r.placed_cnt),
        }
        for r in monthly_rows
    ]

    return jsonify({
        "total_students": total_students,
        "total_predictions": total_predictions,
        "placed": placed,
        "not_placed": not_placed,
        "placement_rate": placement_rate,
        "avg_cgpa": avg_cgpa,
        "dept_distribution": dept_distribution,
        "monthly_trends": monthly_trends,
    }), 200


@admin_bp.route("/export", methods=["GET"])
@jwt_required()
def export_csv():
    if not _require_admin():
        return jsonify({"error": "Admin access required"}), 403

    start_str = request.args.get("start")
    end_str = request.args.get("end")

    query = Prediction.query
    if start_str and end_str:
        try:
            start = datetime.fromisoformat(start_str)
            end = datetime.fromisoformat(end_str)
            if start > end:
                return jsonify({"error": "start date must be before end date"}), 422
            query = query.filter(Prediction.created_at.between(start, end))
        except ValueError:
            return jsonify({"error": "Invalid date format. Use ISO 8601."}), 400

    records = query.order_by(Prediction.created_at.desc()).all()

    output = io.StringIO()
    writer = csv.writer(output)
    writer.writerow([
        "ID", "Student Name", "Email", "CGPA", "Internships", "Projects",
        "Certifications", "Communication", "Aptitude", "Attendance",
        "Prediction", "Probability (%)", "Date",
    ])

    for r in records:
        import json as _json
        snap = _json.loads(r.input_snapshot) if r.input_snapshot else {}
        writer.writerow([
            r.id,
            r.user.name,
            r.user.email,
            snap.get("cgpa", ""),
            snap.get("internships", ""),
            snap.get("projects", ""),
            snap.get("certifications", ""),
            snap.get("communication_score", ""),
            snap.get("aptitude_score", ""),
            snap.get("attendance", ""),
            r.prediction,
            round(r.probability, 2),
            r.created_at.strftime("%Y-%m-%d %H:%M"),
        ])

    response = make_response(output.getvalue())
    response.headers["Content-Disposition"] = "attachment; filename=placement_report.csv"
    response.headers["Content-Type"] = "text/csv"
    return response
