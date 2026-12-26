"""Resolve the built game whether the project is in the workspace or cloned."""
from pathlib import Path

PROJECT = Path(__file__).resolve().parent.parent
URL = (PROJECT / "index.html").resolve().as_uri()
