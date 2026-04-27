from __future__ import annotations

import json
import sys
import traceback
import warnings
from pathlib import Path
from typing import Any

warnings.filterwarnings("ignore")


def _wrapper_path() -> Path:
    return Path(__file__).resolve()


def _kenko_model_dir() -> Path:
    # wrapper.py -> predict -> api -> app -> kenko (parents[3]) -> workspace root -> kenko-model
    return _wrapper_path().parents[4] / "kenko-model"


def _emit_json(payload: dict[str, Any]) -> None:
    print(json.dumps(payload))


def _parse_payload(argv: list[str]) -> dict[str, Any]:
    if len(argv) < 2:
        raise ValueError("Expected JSON payload as first argument.")

    payload = json.loads(argv[1])
    if not isinstance(payload, dict):
        raise ValueError("Payload must be a JSON object.")

    return payload


def _import_predict_risks() -> Any:
    model_dir = _kenko_model_dir()
    model_dir_str = str(model_dir)

    if model_dir_str not in sys.path:
        sys.path.insert(0, model_dir_str)

    from risk_engine import predict_risks

    return predict_risks


def main() -> None:
    try:
        payload = _parse_payload(sys.argv)
        predict_risks = _import_predict_risks()
        result = predict_risks(payload)
        _emit_json(result)
    except Exception as error:
        _emit_json({"error": str(error), "trace": traceback.format_exc()})


if __name__ == "__main__":
    main()
