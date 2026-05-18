#!/usr/bin/env bash
# ─────────────────────────────────────────────────────────────────────
#  Render Build Script for TruthGuard Backend
#  Runs during: pip install → this script → gunicorn start
# ─────────────────────────────────────────────────────────────────────
set -e   # exit on any error

echo "=== Installing Python dependencies ==="
pip install -r requirements.txt

echo "=== Build complete ==="
