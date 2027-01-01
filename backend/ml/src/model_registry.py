"""Save, load and switch (roll back) model versions."""
import json
from pathlib import Path

import joblib

ARTIFACTS_DIR = Path(__file__).resolve().parents[1] / "artifacts"


def set_active(version: str, root: Path = ARTIFACTS_DIR) -> None:
    if not (root / version / "model.joblib").exists():
        raise ValueError(f"Model version {version} not found")
    (root / "active.txt").write_text(version)


def save_model(pipeline, metadata: dict, version: str, root: Path = ARTIFACTS_DIR) -> None:
    folder = root / version
    folder.mkdir(parents=True, exist_ok=False)  # never overwrite a version
    joblib.dump(pipeline, folder / "model.joblib")
    (folder / "metadata.json").write_text(json.dumps({**metadata, "version": version}, indent=2))
    set_active(version, root)


def load_model(root: Path = ARTIFACTS_DIR):
    """Load the active model. Only load files you created yourself."""
    version = (root / "active.txt").read_text().strip()
    folder = root / version
    metadata = json.loads((folder / "metadata.json").read_text())
    return joblib.load(folder / "model.joblib"), metadata