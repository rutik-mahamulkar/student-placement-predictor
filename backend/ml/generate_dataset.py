"""
Generates a synthetic placement dataset and saves it to placement_data.csv.
Run once before training: python ml/generate_dataset.py
"""
import numpy as np
import pandas as pd

np.random.seed(42)
N = 2000

cgpa = np.round(np.random.uniform(4.0, 10.0, N), 2)
internships = np.random.randint(0, 5, N)
projects = np.random.randint(0, 8, N)
certifications = np.random.randint(0, 6, N)
communication = np.round(np.random.uniform(1.0, 10.0, N), 1)
aptitude = np.round(np.random.uniform(20.0, 100.0, N), 1)
attendance = np.round(np.random.uniform(40.0, 100.0, N), 1)
skill_count = np.random.randint(1, 15, N)

# Placement logic: weighted score
score = (
    (cgpa / 10) * 30
    + (internships / 4) * 20
    + (projects / 7) * 10
    + (certifications / 5) * 10
    + (communication / 10) * 10
    + (aptitude / 100) * 10
    + (attendance / 100) * 5
    + (skill_count / 14) * 5
)

# Add noise
score += np.random.normal(0, 5, N)
placed = (score >= 50).astype(int)

df = pd.DataFrame({
    "cgpa": cgpa,
    "internships": internships,
    "projects": projects,
    "certifications": certifications,
    "communication_score": communication,
    "aptitude_score": aptitude,
    "attendance": attendance,
    "skill_count": skill_count,
    "placed": placed,
})

output_path = "ml/placement_data.csv"
df.to_csv(output_path, index=False)
print(f"Dataset saved to {output_path} — {N} records, {placed.sum()} placed ({placed.mean()*100:.1f}%)")
