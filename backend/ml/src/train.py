from sklearn.ensemble import GradientBoostingRegressor, RandomForestRegressor
from sklearn.linear_model import LinearRegression
from sklearn.model_selection import GridSearchCV, KFold
from sklearn.pipeline import Pipeline

from ml.src.dataset import SEED, load_dataset
from ml.src.preprocessing import build_preprocessor, split_data

# name: (model, hyperparameters to try)
CANDIDATES = {
    "linear_regression": (LinearRegression(), {}),
    "random_forest": (
        RandomForestRegressor(random_state=SEED),
        {"model__n_estimators": [200], "model__max_depth": [8, None], "model__min_samples_leaf": [1, 5]},
    ),
    "gradient_boosting": (
        GradientBoostingRegressor(random_state=SEED),
        {"model__n_estimators": [100, 300], "model__learning_rate": [0.05, 0.1], "model__max_depth": [2, 3]},
    ),
}


def compare_models(X_train, y_train) -> dict:
    """Tune each model and return its cross-validation scores."""
    folds = KFold(n_splits=5, shuffle=True, random_state=SEED)
    results = {}
    for name, (model, grid) in CANDIDATES.items():
        pipeline = Pipeline([("preprocessor", build_preprocessor()), ("model", model)])
        search = GridSearchCV(
            pipeline,
            grid,
            cv=folds,
            scoring={"mae": "neg_mean_absolute_error", "rmse": "neg_root_mean_squared_error", "r2": "r2"},
            refit="rmse",
            return_train_score=True,
        )
        search.fit(X_train, y_train)
        best, scores = search.best_index_, search.cv_results_
        results[name] = {
            "cv_mae": -scores["mean_test_mae"][best],
            "cv_rmse": -scores["mean_test_rmse"][best],
            "cv_r2": scores["mean_test_r2"][best],
            "train_rmse": -scores["mean_train_rmse"][best],
            "params": search.best_params_,
            "pipeline": search.best_estimator_,
        }
    return results


def main() -> None:
    X_train, _, y_train, _ = split_data(load_dataset())  # test set stays untouched
    results = compare_models(X_train, y_train)

    print(f"{'model':<20}{'CV MAE':>8}{'CV RMSE':>9}{'CV R2':>8}{'Train RMSE':>12}")
    for name, r in sorted(results.items(), key=lambda item: item[1]["cv_rmse"]):
        print(f"{name:<20}{r['cv_mae']:>8.3f}{r['cv_rmse']:>9.3f}{r['cv_r2']:>8.3f}{r['train_rmse']:>12.3f}")
        print("  best params:", r["params"])


if __name__ == "__main__":
    main()