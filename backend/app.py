import os
from flask import Flask
from config import Config
from extensions import db, jwt, bcrypt, cors

def create_app():
    app = Flask(__name__)
    app.config.from_object(Config)

    os.makedirs(app.config["UPLOAD_FOLDER"], exist_ok=True)

    db.init_app(app)
    jwt.init_app(app)
    bcrypt.init_app(app)
    cors.init_app(app, resources={r"/api/*": {"origins": "*"}})

    from routes.auth import auth_bp
    from routes.student import student_bp
    from routes.prediction import prediction_bp
    from routes.admin import admin_bp
    from routes.resume import resume_bp
    from routes.jobs import jobs_bp

    app.register_blueprint(auth_bp, url_prefix="/api")
    app.register_blueprint(student_bp, url_prefix="/api")
    app.register_blueprint(prediction_bp, url_prefix="/api")
    app.register_blueprint(admin_bp, url_prefix="/api/admin")
    app.register_blueprint(resume_bp, url_prefix="/api")
    app.register_blueprint(jobs_bp, url_prefix="/api")

    with app.app_context():
        db.create_all()
        _seed_admin()

    return app


def _seed_admin():
    from models import User
    from extensions import bcrypt as _bcrypt
    if not User.query.filter_by(role="admin").first():
        admin = User(
            name="Rutik",
            email="rutik@placement.com",
            password=_bcrypt.generate_password_hash("Rutik@007").decode("utf-8"),
            role="admin",
        )
        db.session.add(admin)
        db.session.commit()
        print("Default admin created: rutik@placement.com / Rutik@007")


if __name__ == "__main__":
    application = create_app()
    application.run(debug=True, port=5000)
