"""Validate one student's input and predict marks."""
import pandas as pd

from ml.src.dataset import FEATURE_RANGES


def category(marks: float) -> str:
    if marks >= 85:
        return "Excellent"
    if marks >= 70:
        return "Good"
    if marks >= 50:
        return "Average"
    return "Needs Support"


def predict_marks(pipeline, metadata: dict, data: dict) -> dict:
    for name, (low, high) in FEATURE_RANGES.items():
        value = data.get(name)
        if not isinstance(value, (int, float)) or not low <= value <= high:
            raise ValueError(f"{name} must be a number from {low} to {high}")
    if data["extracurricular"] not in (0, 1):
        raise ValueError("extracurricular must be 0 or 1")
    row = pd.DataFrame([data])[metadata["features"]]
    marks = round(float(min(max(pipeline.predict(row)[0], 0), 100)), 1)
    return {
        "predicted_marks": marks,
        "performance_category": category(marks),
        "model_version": metadata["version"],
    }