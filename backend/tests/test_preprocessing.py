import numpy as np
import pytest

from ml.src.dataset import generate_synthetic
from ml.src.preprocessing import FEATURES, build_preprocessor, split_data


@pytest.fixture
def split():
    return split_data(generate_synthetic(500))


def test_no_overlap_between_train_and_test(split):
    X_train, X_test, _, _ = split
    assert set(X_train.index).isdisjoint(X_test.index)
    assert len(X_train) + len(X_test) == 500


def test_output_has_no_missing_values(split):
    X_train, X_test, _, _ = split
    preprocessor = build_preprocessor()
    train = preprocessor.fit_transform(X_train)
    test = preprocessor.transform(X_test)
    assert train.shape[1] == test.shape[1] == len(FEATURES)
    assert not np.isnan(train).any()
    assert not np.isnan(test).any()


def test_statistics_come_from_training_data_only(split):
    X_train = split[0]
    preprocessor = build_preprocessor().fit(X_train)
    imputer = preprocessor.named_transformers_["numeric"]["imputer"]
    expected = X_train.drop(columns="extracurricular").median()
    np.testing.assert_allclose(imputer.statistics_, expected)