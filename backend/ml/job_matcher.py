JOB_ROLES = {
    "Frontend Developer": {
        "required": ["html", "css", "javascript", "react", "bootstrap", "git"],
        "bonus":    ["typescript", "vue", "angular", "tailwind", "redux", "figma"],
        "description": "Build user interfaces and web applications",
        "avg_salary": "4-8 LPA",
        "icon": "fa-laptop-code",
        "color": "#3b82f6",
    },
    "Backend Developer": {
        "required": ["python", "sql", "rest api", "git", "linux"],
        "bonus":    ["django", "flask", "node", "docker", "postgresql", "redis"],
        "description": "Build server-side logic and APIs",
        "avg_salary": "5-10 LPA",
        "icon": "fa-server",
        "color": "#8b5cf6",
    },
    "Full Stack Developer": {
        "required": ["html", "css", "javascript", "python", "sql", "git"],
        "bonus":    ["react", "node", "django", "docker", "mongodb", "rest api"],
        "description": "Work on both frontend and backend systems",
        "avg_salary": "6-12 LPA",
        "icon": "fa-layer-group",
        "color": "#06b6d4",
    },
    "Data Analyst": {
        "required": ["python", "sql", "excel", "pandas", "numpy"],
        "bonus":    ["tableau", "power bi", "data visualization", "statistics", "r"],
        "description": "Analyze data to drive business decisions",
        "avg_salary": "4-9 LPA",
        "icon": "fa-chart-bar",
        "color": "#f59e0b",
    },
    "Data Scientist": {
        "required": ["python", "machine learning", "pandas", "numpy", "sql", "statistics"],
        "bonus":    ["deep learning", "tensorflow", "pytorch", "scikit-learn", "nlp", "data visualization"],
        "description": "Build ML models and derive insights from data",
        "avg_salary": "7-15 LPA",
        "icon": "fa-brain",
        "color": "#10b981",
    },
    "Machine Learning Engineer": {
        "required": ["python", "machine learning", "scikit-learn", "numpy", "pandas", "git"],
        "bonus":    ["deep learning", "tensorflow", "pytorch", "docker", "aws", "mlops"],
        "description": "Deploy and maintain ML models in production",
        "avg_salary": "8-18 LPA",
        "icon": "fa-robot",
        "color": "#ec4899",
    },
    "DevOps Engineer": {
        "required": ["linux", "git", "docker", "aws", "ci/cd"],
        "bonus":    ["kubernetes", "terraform", "ansible", "jenkins", "azure", "python"],
        "description": "Automate deployment and manage infrastructure",
        "avg_salary": "6-14 LPA",
        "icon": "fa-gears",
        "color": "#ef4444",
    },
    "Android Developer": {
        "required": ["java", "kotlin", "git", "sql"],
        "bonus":    ["react", "firebase", "rest api", "kotlin", "android"],
        "description": "Build mobile applications for Android",
        "avg_salary": "4-10 LPA",
        "icon": "fa-mobile-screen",
        "color": "#84cc16",
    },
    "Cloud Engineer": {
        "required": ["aws", "linux", "python", "git", "docker"],
        "bonus":    ["azure", "gcp", "kubernetes", "terraform", "ci/cd"],
        "description": "Design and manage cloud infrastructure",
        "avg_salary": "7-16 LPA",
        "icon": "fa-cloud",
        "color": "#0ea5e9",
    },
    "Software Tester / QA": {
        "required": ["selenium", "sql", "git", "python"],
        "bonus":    ["junit", "jira", "postman", "rest api", "agile", "scrum"],
        "description": "Test and ensure software quality",
        "avg_salary": "3-7 LPA",
        "icon": "fa-bug",
        "color": "#d97706",
    },
}


def match_jobs(student_skills):
    skills_lower = {s.strip().lower() for s in student_skills if s.strip()}
    results = []

    for role, data in JOB_ROLES.items():
        required = data["required"]
        bonus = data["bonus"]

        req_matched = [s for s in required if s in skills_lower]
        req_missing = [s for s in required if s not in skills_lower]
        bon_matched = [s for s in bonus if s in skills_lower]
        bon_missing = [s for s in bonus if s not in skills_lower]

        req_score = (len(req_matched) / len(required)) * 70 if required else 0
        bon_score = (len(bon_matched) / len(bonus)) * 30 if bonus else 0
        match_pct = round(req_score + bon_score, 1)

        req_pct = len(req_matched) / len(required) if required else 0
        eligible = req_pct >= 0.4

        todo = []
        for skill in req_missing:
            todo.append({"skill": skill.title(), "priority": "high", "reason": "Required skill"})
        for skill in bon_missing[:4]:
            todo.append({"skill": skill.title(), "priority": "medium", "reason": "Bonus skill"})

        results.append({
            "role": role,
            "match_percentage": match_pct,
            "eligible": eligible,
            "description": data["description"],
            "avg_salary": data["avg_salary"],
            "icon": data["icon"],
            "color": data["color"],
            "matched_skills": req_matched + bon_matched,
            "missing_required": req_missing,
            "missing_bonus": bon_missing,
            "todo": todo,
            "required_count": len(required),
            "req_matched_count": len(req_matched),
        })

    results.sort(key=lambda x: (not x["eligible"], -x["match_percentage"]))
    return results
