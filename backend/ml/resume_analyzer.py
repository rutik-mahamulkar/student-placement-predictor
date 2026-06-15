import re

SKILL_KEYWORDS = [
    "python", "java", "javascript", "typescript", "c++", "c#", "ruby", "go",
    "rust", "php", "swift", "kotlin", "scala", "perl", "r", "matlab",
    "react", "angular", "vue", "html", "css", "bootstrap", "tailwind",
    "jquery", "sass", "webpack", "next.js", "redux",
    "node", "express", "django", "flask", "spring", "fastapi", "laravel",
    "rest api", "graphql", "microservices",
    "sql", "mysql", "postgresql", "mongodb", "redis", "sqlite", "oracle",
    "cassandra", "firebase", "dynamodb",
    "machine learning", "deep learning", "nlp", "computer vision", "data science",
    "tensorflow", "pytorch", "keras", "scikit-learn", "pandas", "numpy",
    "data analysis", "data visualization", "statistics", "tableau", "power bi",
    "aws", "azure", "gcp", "docker", "kubernetes", "linux", "git", "github",
    "ci/cd", "jenkins", "terraform", "ansible",
    "communication", "leadership", "teamwork", "problem solving", "agile",
    "scrum", "project management", "critical thinking",
    "excel", "jira", "figma", "postman", "selenium", "junit",
]


def _match_skills(text):
    text_lower = text.lower()
    found = []
    for skill in SKILL_KEYWORDS:
        if " " in skill or "/" in skill or "." in skill:
            if skill in text_lower:
                found.append(skill)
        else:
            if re.search(r"\b" + re.escape(skill) + r"\b", text_lower):
                found.append(skill)
    return found


def extract_skills_from_pdf(file_path):
    try:
        import PyPDF2
        text = ""
        with open(file_path, "rb") as f:
            reader = PyPDF2.PdfReader(f)
            for page in reader.pages:
                text += (page.extract_text() or "") + " "
        return _match_skills(text)
    except Exception as e:
        print(f"PDF error: {e}")
        return []


def extract_skills_from_docx(file_path):
    try:
        from docx import Document
        doc = Document(file_path)
        text = ""
        for para in doc.paragraphs:
            text += para.text + " "
        for table in doc.tables:
            for row in table.rows:
                for cell in row.cells:
                    text += cell.text + " "
        return _match_skills(text)
    except ImportError:
        return _extract_docx_fallback(file_path)
    except Exception as e:
        print(f"DOCX error: {e}")
        return []


def _extract_docx_fallback(file_path):
    try:
        import zipfile
        text = ""
        with zipfile.ZipFile(file_path, "r") as z:
            if "word/document.xml" in z.namelist():
                xml = z.read("word/document.xml").decode("utf-8", errors="ignore")
                text = re.sub(r"<[^>]+>", " ", xml)
        return _match_skills(text)
    except Exception as e:
        print(f"DOCX fallback error: {e}")
        return []


def extract_skills(file_path):
    ext = file_path.rsplit(".", 1)[-1].lower()
    if ext == "pdf":
        return extract_skills_from_pdf(file_path)
    elif ext == "docx":
        return extract_skills_from_docx(file_path)
    return []
