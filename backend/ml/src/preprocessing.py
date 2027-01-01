import pandas as pd
from sklearn.compose import ColumnTransformer
from sklearn.impute import SimpleImputer
from sklearn.model_selection import train_test_split
from sklearn.pipeline import Pipeline
from sklearn.preprocessing import StandardScaler

from ml.src.dataset import FEATURE_RANGES, SEED, TARGET

FEATURES = list(FEATURE_RANGES)
BINARY_FEATURES = ["extracurricular"]
NUMERIC_FEATURES = [name for name in FEATURES if name not in BINARY_FEATURES]


def split_data(df: pd.DataFrame, test_size: float = 0.2):
    """Drop duplicates first, so a row cannot be in both train and test."""
    df = df.drop_duplicates()
    return train_test_split(df[FEATURES], df[TARGET], test_size=test_size, random_state=SEED)


def build_preprocessor() -> ColumnTransformer:
    """Return an unfitted transformer. Fit it on training data only."""
    numeric = Pipeline([
        ("imputer", SimpleImputer(strategy="median")),
        ("scaler", StandardScaler()),
    ])
    binary = SimpleImputer(strategy="most_frequent")
    return ColumnTransformer([
        ("numeric", numeric, NUMERIC_FEATURES),
        ("binary", binary, BINARY_FEATURES),
    ])