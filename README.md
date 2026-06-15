# Student Placement Predictor

A web application that helps students find out their chances of getting placed based on their academic performance and skills.

---

## What it does

You enter your details like CGPA, number of internships, projects, certifications, communication score, aptitude score and attendance. The system runs your data through machine learning models and tells you:

- Whether you are likely to get **Placed or Not Placed**
- Your placement **probability percentage**
- Which **job roles** you are eligible for based on your skills
- What you need to **improve** to increase your chances

---

## Features

- **Student Login & Registration** — each student has their own account
- **Placement Prediction** — uses 3 ML models (Logistic Regression, Decision Tree, Random Forest)
- **Job Role Matcher** — shows which roles like Frontend Dev, Data Analyst, DevOps etc. match your skills and by how much percent
- **Skill Gap Analysis** — tells you what skills you're missing
- **Resume Analyzer** — upload your PDF or DOCX resume and it auto-reads your skills
- **Prediction History** — see all your past predictions
- **Admin Panel** — admin can view all students, see analytics, and export reports as CSV
- **Charts & Analytics** — bar charts, pie charts, placement trends using Chart.js

---

## Tech Stack

| Part | Technology |
|------|-----------|
| Frontend | React.js, Bootstrap, Chart.js |
| Backend | Python Flask |
| Database | SQLite (can switch to MySQL) |
| Machine Learning | Scikit-learn |
| Authentication | JWT tokens |

---

## How to run

### Backend
```bash
cd backend
python -m venv venv
venv\Scripts\activate
pip install -r requirements.txt
python ml/train_model.py
python app.py
```

### Frontend
```bash
cd frontend
npm install
npm start
```

Open **http://localhost:3000** in your browser.

Default admin login:
- Email: rutik@placement.com
- Password: Rutik@007

---

## Project Structure

```
student-placement-predictor/
├── backend/
│   ├── app.py
│   ├── models.py
│   ├── routes/
│   └── ml/
├── frontend/
│   └── src/
│       ├── pages/
│       └── components/
└── database/
    └── placement.sql
```

---

## Screenshots

> Login page with background, student dashboard, prediction result with all 3 model scores, job role matcher with match percentage and improvement tips.

---

## Why I built this

Placement season is stressful and most students don't know where they stand. This project gives students a clear picture of their placement chances before they even sit for interviews, so they can work on the right things in time.

---

## Author

Rutik Mahamulkar
