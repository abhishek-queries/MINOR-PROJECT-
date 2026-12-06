#!/bin/bash
cd "$(dirname "$0")/backend"
pip install -r requirements.txt
(sleep 2; xdg-open http://127.0.0.1:5000 2>/dev/null || open http://127.0.0.1:5000 2>/dev/null) &
python3 app.py
