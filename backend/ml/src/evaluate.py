"""Pick the best model by CV, test it once and save it."""
import sys
from datetime import datetime, timezone

import sklearn
from sklearn.metrics import mean_absolute_error, mean_squared_error, r2_score

from ml.src.dataset import DATASET_VERSION, load_dataset
from ml.src.model_registry import save_model
from ml.src.preprocessing import FEATURES, split_data
from ml.src.train import compare_models


def main(version: str = "1.0.0") -> None:
    X_train, X_test, y_train, y_test = split_data(load_dataset())
    results = compare_models(X_train, y_train)
    name = min(results, key=lambda key: results[key]["cv_rmse"])
    pipeline = results[name]["pipeline"]

    predicted = pipeline.predict(X_test).clip(0, 100)
    mse = mean_squared_error(y_test, predicted)
    metrics = {
        "mae": mean_absolute_error(y_test, predicted),
        "mse": mse,
        "rmse": mse ** 0.5,
        "r2": r2_score(y_test, predicted),
    }
    metrics = {key: round(float(value), 3) for key, value in metrics.items()}

    save_model(pipeline, {
        "model": name,
        "dataset_version": DATASET_VERSION,
        "data_type": "synthetic",
        "features": FEATURES,
        "sklearn_version": sklearn.__version__,
        "trained_at": datetime.now(timezone.utc).isoformat(),
        "test_metrics": metrics,
    }, version)
    print("Saved:", name, version, metrics)


if __name__ == "__main__":
    main(*sys.argv[1:2])