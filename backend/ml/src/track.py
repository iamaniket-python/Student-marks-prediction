"""Run the model comparison and record every model in MLflow."""
from pathlib import Path

import mlflow

from ml.src.dataset import DATASET_VERSION, SEED, load_dataset
from ml.src.preprocessing import split_data
from ml.src.train import compare_models

BACKEND_DIR = Path(__file__).resolve().parents[2]
TRACKING_URI = f"sqlite:///{(BACKEND_DIR / 'mlflow.db').as_posix()}"
EXPERIMENT = "student-marks"


def main() -> None:
    X_train, _, y_train, _ = split_data(load_dataset())
    results = compare_models(X_train, y_train)

    mlflow.set_tracking_uri(TRACKING_URI)
    mlflow.set_experiment(EXPERIMENT)

    for name, result in results.items():
        with mlflow.start_run(run_name=name):
            mlflow.set_tags({"dataset_version": DATASET_VERSION, "data_type": "synthetic"})
            mlflow.log_params({"seed": SEED, "train_rows": len(X_train), **result["params"]})
            mlflow.log_metrics({
                key: float(result[key])
                for key in ("cv_mae", "cv_rmse", "cv_r2", "train_rmse")
            })
        print("Logged:", name)


if __name__ == "__main__":
    main()