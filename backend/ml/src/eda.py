"""Exploratory Data Analysis: print a summary and save plots."""
from pathlib import Path

import matplotlib

matplotlib.use("Agg")  # save plots to files, no window needed
import matplotlib.pyplot as plt
import seaborn as sns

from ml.src.dataset import COLUMNS, TARGET, load_dataset

REPORTS_DIR = Path(__file__).resolve().parents[1] / "reports"


def count_outliers(series) -> int:
    """Count values outside 1.5 x IQR."""
    q1, q3 = series.quantile([0.25, 0.75])
    margin = 1.5 * (q3 - q1)
    return int(((series < q1 - margin) | (series > q3 + margin)).sum())


def save_plot(name: str) -> None:
    plt.tight_layout()
    plt.savefig(REPORTS_DIR / name, dpi=120)
    plt.close()


def main() -> None:
    df = load_dataset()
    print("Shape:", df.shape)
    print("\nMissing values:\n", df.isna().sum())
    print("\nDuplicate rows:", df.duplicated().sum())

    df = df.drop_duplicates()
    print("\nSummary:\n", df.describe().T.round(2))

    print("\nOutliers (IQR):")
    for column in COLUMNS:
        if column != "extracurricular":
            print(f"  {column}: {count_outliers(df[column])}")

    correlation = df.corr()
    print("\nCorrelation with target:\n", correlation[TARGET].sort_values(ascending=False).round(2))

    REPORTS_DIR.mkdir(exist_ok=True)

    df.hist(bins=30, figsize=(12, 9))
    save_plot("distributions.png")

    plt.figure(figsize=(9, 7))
    sns.heatmap(correlation, annot=True, fmt=".2f", cmap="coolwarm", center=0)
    save_plot("correlation.png")

    plt.figure(figsize=(7, 5))
    sns.boxplot(x=df["study_hours"])
    save_plot("study_hours_boxplot.png")

    print("\nPlots saved in:", REPORTS_DIR)


if __name__ == "__main__":
    main()