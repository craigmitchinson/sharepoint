"""Starts Frontier Studio on this computer and opens it: python3 start.py
The first run makes a private Python environment beside this file and installs FastAPI and Uvicorn. Needs Python 3.10 or later."""
import os
import subprocess
import sys
import threading
import venv
import webbrowser
from pathlib import Path

HERE = Path(__file__).resolve().parent
ENV = HERE / ".venv"
PY = ENV / ("Scripts/python.exe" if os.name == "nt" else "bin/python")
PORT = os.environ.get("STUDIO_PORT", "8000")

if sys.version_info < (3, 10):
    sys.exit("Frontier Studio needs Python 3.10 or later. This is " + sys.version.split()[0] + ".")
if not PY.exists():
    print("Setting up, once only...")
    venv.create(ENV, with_pip=True)
if subprocess.run([PY, "-c", "import fastapi, uvicorn"], capture_output=True).returncode:
    if subprocess.run([PY, "-m", "pip", "install", "-q", "-r", HERE / "api" / "requirements.txt"]).returncode:
        sys.exit("Could not install FastAPI. You can still open studio/index.html on its own; votes will stay in your browser.")
print(f"Frontier Studio is at http://127.0.0.1:{PORT}  (Control and C to stop)")
if "--no-open" not in sys.argv:
    threading.Timer(1.5, webbrowser.open, [f"http://127.0.0.1:{PORT}"]).start()
try:
    # 127.0.0.1 only: nobody else can reach it until sign-in replaces who() in api/main.py
    subprocess.run([PY, "-m", "uvicorn", "main:app", "--factory", "--host", "127.0.0.1", "--port", PORT, "--app-dir", HERE / "api", "--log-level", "warning"])
except KeyboardInterrupt:
    pass
