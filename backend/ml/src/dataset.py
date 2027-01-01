import json
from pathlib import Path

import numpy as np
import pandas as pd

SEED = 42
DATASET_VERSION = "1.0.0"
DATA_DIR = Path(__file__).resolve().parents[1] / "datasets"
DATA_PATH = DATA_DIR / f"student_marks_synthetic_v{DATASET_VERSION}.csv"

# column: (min, max)
FEATURE_RANGES = {
    "study_hours": (0, 24),
    "attendance": (0, 100),
    "previous_marks": (0, 100),
    "assignment_completion": (0, 100),
    "sleep_hours": (0, 24),
    "extracurricular": (0, 1),
    "study_consistency": (0, 100),
}
TARGET = "final_marks"
COLUMNS = [*FEATURE_RANGES, TARGET]


def generate_synthetic(n_rows: int = 2000, seed: int = SEED) -> pd.DataFrame:
    """Create reproducible data with missing values, outliers and duplicates."""
    rng = np.random.default_rng(seed)

    def clipped_normal(mean, std, low, high):
        return rng.normal(mean, std, n_rows).clip(low, high).round(1)

    df = pd.DataFrame({
        "study_hours": clipped_normal(4.5, 2.0, 0, 12),
        "attendance": clipped_normal(78, 12, 30, 100),
        "previous_marks": clipped_normal(65, 14, 10, 100),
        "assignment_completion": clipped_normal(75, 17, 10, 100),
        "sleep_hours": clipped_normal(7, 1.2, 3, 11),
        "extracurricular": rng.integers(0, 2, n_rows),
        "study_consistency": clipped_normal(65, 18, 0, 100),
    })

    marks = (
        2.0
        + 2.4 * df["study_hours"]
        + 0.15 * df["attendance"]
        + 0.42 * df["previous_marks"]
        + 0.10 * df["assignment_completion"]
        - 0.9 * (df["sleep_hours"] - 7.5) ** 2
        + 1.0 * df["extracurricular"]
        + 0.08 * df["study_consistency"]
        + rng.normal(0, 5, n_rows)
    )
    df[TARGET] = marks.clip(0, 100).round(1)

    # Rare but valid extreme study hours (outliers to investigate in Phase 2)
    outliers = rng.choice(n_rows, size=max(1, n_rows // 200), replace=False)
    df.loc[outliers, "study_hours"] = rng.uniform(13, 16, len(outliers)).round(1)

    # About 2% missing values in some features; never in the target
    for column in ("attendance", "sleep_hours", "assignment_completion"):
        df.loc[rng.random(n_rows) < 0.02, column] = np.nan

    # About 1% duplicated rows
    duplicates = df.sample(max(1, n_rows // 100), random_state=seed)
    return pd.concat([df, duplicates], ignore_index=True)


def validate(df: pd.DataFrame) -> None:
    missing = set(COLUMNS) - set(df.columns)
    if missing:
        raise ValueError(f"Missing columns: {sorted(missing)}")
    if df.empty:
        raise ValueError("Dataset is empty")
    for column, (low, high) in {**FEATURE_RANGES, TARGET: (0, 100)}.items():
        if not pd.api.types.is_numeric_dtype(df[column]):
            raise ValueError(f"{column} must be numeric")
        if not df[column].dropna().between(low, high).all():
            raise ValueError(f"{column} has values outside {low}-{high}")
    if df[TARGET].isna().any():
        raise ValueError("Target has missing values")
    if not df["extracurricular"].dropna().isin([0, 1]).all():
        raise ValueError("extracurricular must be 0 or 1")


def load_dataset(path: Path = DATA_PATH) -> pd.DataFrame:
    df = pd.read_csv(path)
    validate(df)
    return df


def main() -> None:
    df = generate_synthetic()
    validate(df)
    DATA_DIR.mkdir(parents=True, exist_ok=True)
    df.to_csv(DATA_PATH, index=False)
    metadata = {
        "version": DATASET_VERSION,
        "synthetic": True,
        "seed": SEED,
        "rows": len(df),
        "duplicate_rows": int(df.duplicated().sum()),
        "missing_values": {k: int(v) for k, v in df.isna().sum().items() if v},
    }
    DATA_PATH.with_suffix(".json").write_text(json.dumps(metadata, indent=2))
    print(json.dumps(metadata, indent=2))


if __name__ == "__main__":
    main()