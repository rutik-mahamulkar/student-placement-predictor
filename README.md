# AI-Powered Student Placement Prediction System

A full-stack web application that predicts student placement probability using Machine Learning.

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React.js, Bootstrap 5, Chart.js |
| Backend | Python Flask, Flask-JWT-Extended, SQLAlchemy |
| Database | MySQL |
| ML | Scikit-learn (LR, DT, Random Forest) |
| Auth | JWT (24h expiry), bcrypt password hashing |

---

## Project Structure

```
Student Placement Prediction/
├── backend/
│   ├── app.py              # Flask entry point
│   ├── config.py           # Configuration
│   ├── extensions.py       # Shared extensions
│   ├── models.py           # SQLAlchemy models
│   ├── requirements.txt
│   ├── .env                # Environment variables (edit this)
│   ├── routes/
│   │   ├── auth.py         # Register / Login
│   │   ├── student.py      # Profile management
│   │   ├── prediction.py   # ML prediction
│   │   ├── admin.py        # Admin endpoints
│   │   └── resume.py       # Resume upload & skill gap
│   ├── ml/
│   │   ├── generate_dataset.py   # Synthetic data generator
│   │   ├── train_model.py        # Model training script
│   │   ├── predict.py            # Prediction logic
│   │   └── resume_analyzer.py   # PDF skill extractor
│   └── uploads/resumes/    # Uploaded resumes (auto-created)
├── frontend/
│   ├── public/index.html
│   ├── package.json
│   └── src/
│       ├── App.js
│       ├── index.js
│       ├── context/AuthContext.js
│       ├── utils/api.js
│       ├── styles/global.css
│       ├── components/
│       │   ├── Layout.js
│       │   ├── Sidebar.js
│       │   └── Navbar.js
│       └── pages/
│           ├── HomePage.js
│           ├── LoginPage.js
│           ├── RegisterPage.js
│           ├── StudentDashboard.js
│           ├── ProfilePage.js
│           ├── PredictionPage.js
│           ├── PredictionHistoryPage.js
│           ├── ResumeAnalyzerPage.js
│           ├── SkillGapPage.js
│           ├── AdminDashboard.js
│           └── AnalyticsDashboard.js
├── database/
│   └── placement.sql       # MySQL schema
└── README.md
```

---

## Installation Guide

### Prerequisites
- Python 3.10+
- Node.js 18+
- MySQL 8.0+

---

### 1. Database Setup

```sql
-- In MySQL client:
CREATE DATABASE student_placement;
-- Or run the schema file:
mysql -u root -p < database/placement.sql
```

---

### 2. Backend Setup

```bash
cd backend

# Create virtual environment
python -m venv venv
venv\Scripts\activate          # Windows
# source venv/bin/activate     # Mac/Linux

# Install dependencies
pip install -r requirements.txt

# Configure environment
# Edit .env — set your MySQL password and secret keys

# Train ML models (first time only)
python ml/train_model.py

# Start Flask server
python app.py
```

Backend runs at: http://localhost:5000

Default admin account (auto-created):
- Email: admin@placement.com
- Password: Admin@1234

---

### 3. Frontend Setup

```bash
cd frontend

# Install dependencies
npm install

# Start React dev server
npm start
```

Frontend runs at: http://localhost:3000

---

## API Endpoints

### Auth
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | /api/register | Student registration |
| POST | /api/login | Login (student + admin) |

### Student
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | /api/profile | Get profile |
| PUT | /api/profile | Update profile & academic details |
| POST | /api/predict | Run placement prediction |
| GET | /api/predictions | Prediction history |
| POST | /api/upload-resume | Upload PDF/DOCX resume |
| GET | /api/resume | Get resume info |
| GET | /api/skill-gap | Skill gap analysis |

### Admin
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | /api/admin/students | List all students (paginated) |
| DELETE | /api/admin/student/{id} | Delete student |
| PUT | /api/admin/student/{id}/toggle | Activate/deactivate |
| GET | /api/admin/analytics | Placement analytics |
| GET | /api/admin/export | Export CSV report |

---

## ML Models

Three models are trained and compared:
- **Logistic Regression** — baseline linear model
- **Decision Tree** — interpretable tree-based model
- **Random Forest** — ensemble model (usually best accuracy)

The best model by accuracy is auto-selected. All three probability scores are returned in the prediction response.

Input features: CGPA, Internships, Projects, Certifications, Communication Score, Aptitude Score, Attendance, Skill Count

---

## Deployment

### Backend (Render / Railway)
1. Set environment variables in the platform dashboard
2. Set `FLASK_ENV=production`
3. Use `gunicorn app:create_app()` as start command

### Frontend (Vercel / Netlify)
1. Set `REACT_APP_API_URL=https://your-backend-url.com/api`
2. Run `npm run build`
3. Deploy the `build/` folder
