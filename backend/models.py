from datetime import datetime
from extensions import db


class User(db.Model):
    __tablename__ = "students"

    id = db.Column(db.Integer, primary_key=True)
    name = db.Column(db.String(120), nullable=False)
    email = db.Column(db.String(120), unique=True, nullable=False)
    password = db.Column(db.String(255), nullable=False)
    role = db.Column(db.Enum("student", "admin"), default="student", nullable=False)
    is_active = db.Column(db.Boolean, default=True)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)

    details = db.relationship("StudentDetails", backref="user", uselist=False, cascade="all, delete-orphan")
    predictions = db.relationship("Prediction", backref="user", cascade="all, delete-orphan")
    resume = db.relationship("Resume", backref="user", uselist=False, cascade="all, delete-orphan")

    def to_dict(self):
        return {
            "id": self.id,
            "name": self.name,
            "email": self.email,
            "role": self.role,
            "is_active": self.is_active,
            "created_at": self.created_at.isoformat(),
        }


class StudentDetails(db.Model):
    __tablename__ = "student_details"

    id = db.Column(db.Integer, primary_key=True)
    student_id = db.Column(db.Integer, db.ForeignKey("students.id"), nullable=False, unique=True)
    cgpa = db.Column(db.Float, nullable=True)
    internships = db.Column(db.Integer, default=0)
    projects = db.Column(db.Integer, default=0)
    certifications = db.Column(db.Integer, default=0)
    communication_score = db.Column(db.Float, default=0.0)
    aptitude_score = db.Column(db.Float, default=0.0)
    attendance = db.Column(db.Float, default=0.0)
    skills = db.Column(db.Text, default="")
    department = db.Column(db.String(100), default="")
    graduation_year = db.Column(db.Integer, nullable=True)
    contact = db.Column(db.String(20), default="")
    updated_at = db.Column(db.DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

    def to_dict(self):
        return {
            "id": self.id,
            "student_id": self.student_id,
            "cgpa": self.cgpa,
            "internships": self.internships,
            "projects": self.projects,
            "certifications": self.certifications,
            "communication_score": self.communication_score,
            "aptitude_score": self.aptitude_score,
            "attendance": self.attendance,
            "skills": self.skills.split(",") if self.skills else [],
            "department": self.department,
            "graduation_year": self.graduation_year,
            "contact": self.contact,
            "updated_at": self.updated_at.isoformat() if self.updated_at else None,
        }


class Prediction(db.Model):
    __tablename__ = "predictions"

    id = db.Column(db.Integer, primary_key=True)
    student_id = db.Column(db.Integer, db.ForeignKey("students.id"), nullable=False)
    prediction = db.Column(db.Enum("Placed", "Not Placed"), nullable=False)
    probability = db.Column(db.Float, nullable=False)
    lr_probability = db.Column(db.Float, nullable=True)
    rf_probability = db.Column(db.Float, nullable=True)
    dt_probability = db.Column(db.Float, nullable=True)
    recommendations = db.Column(db.Text, default="")
    input_snapshot = db.Column(db.Text, default="")
    created_at = db.Column(db.DateTime, default=datetime.utcnow)

    def to_dict(self):
        import json
        return {
            "id": self.id,
            "student_id": self.student_id,
            "prediction": self.prediction,
            "probability": self.probability,
            "lr_probability": self.lr_probability,
            "rf_probability": self.rf_probability,
            "dt_probability": self.dt_probability,
            "recommendations": json.loads(self.recommendations) if self.recommendations else [],
            "input_snapshot": json.loads(self.input_snapshot) if self.input_snapshot else {},
            "created_at": self.created_at.isoformat(),
        }


class Resume(db.Model):
    __tablename__ = "resumes"

    id = db.Column(db.Integer, primary_key=True)
    student_id = db.Column(db.Integer, db.ForeignKey("students.id"), nullable=False, unique=True)
    file_path = db.Column(db.String(255), nullable=False)
    original_filename = db.Column(db.String(255), nullable=False)
    extracted_skills = db.Column(db.Text, default="")
    uploaded_at = db.Column(db.DateTime, default=datetime.utcnow)

    def to_dict(self):
        return {
            "id": self.id,
            "student_id": self.student_id,
            "original_filename": self.original_filename,
            "extracted_skills": self.extracted_skills.split(",") if self.extracted_skills else [],
            "uploaded_at": self.uploaded_at.isoformat(),
        }
