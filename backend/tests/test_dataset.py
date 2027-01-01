import pandas as pd
import pytest

from ml.src.dataset import COLUMNS, generate_synthetic, load_dataset, validate


@pytest.fixture
def df():
    return generate_synthetic(500)


def test_schema_and_ranges(df):
    validate(df)
    assert list(df.columns) == COLUMNS


def test_reproducible():
    pd.testing.assert_frame_equal(generate_synthetic(200), generate_synthetic(200))


def test_has_dirty_data_for_preprocessing(df):
    assert df.duplicated().sum() > 0
    assert df.isna().sum().sum() > 0


@pytest.mark.parametrize("column,value", [("attendance", 120), ("extracurricular", 0.5)])
def test_rejects_invalid_values(df, column, value):
    df[column] = df[column].astype(float)
    df.loc[0, column] = value
    with pytest.raises(ValueError):
        validate(df)


def test_rejects_missing_column(df):
    with pytest.raises(ValueError):
        validate(df.drop(columns="attendance"))


def test_csv_round_trip(df, tmp_path):
    path = tmp_path / "data.csv"
    df.to_csv(path, index=False)
    assert len(load_dataset(path)) == len(df)