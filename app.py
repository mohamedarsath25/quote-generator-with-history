from flask import Flask, render_template, jsonify
import sqlite3
from pathlib import Path
from datetime import datetime
import requests

app = Flask(__name__)
DB_PATH = Path(__file__).with_name("quotes.db")
QUOTE_API = "https://zenquotes.io/api/random"

def get_db():
    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row
    return conn

def initialize_db():
    with get_db() as conn:
        conn.execute("""
            CREATE TABLE IF NOT EXISTS quote_history (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                quote TEXT NOT NULL,
                author TEXT NOT NULL,
                saved_at TEXT NOT NULL
            )
        """)

@app.route("/")
def index():
    return render_template("index.html")

@app.post("/api/quote")
def get_random_quote():
    try:
        response = requests.get(QUOTE_API, timeout=12)
        response.raise_for_status()
        data = response.json()
        if not isinstance(data, list) or not data or "q" not in data[0]:
            return jsonify({"error": "The quote service returned an unexpected response."}), 502

        quote = str(data[0].get("q", "")).strip()
        author = str(data[0].get("a", "Unknown")).strip() or "Unknown"
        if not quote:
            return jsonify({"error": "The quote service returned an empty quote."}), 502

        saved_at = datetime.now().isoformat(timespec="seconds")
        with get_db() as conn:
            cursor = conn.execute(
                "INSERT INTO quote_history (quote, author, saved_at) VALUES (?, ?, ?)",
                (quote, author, saved_at)
            )
            quote_id = cursor.lastrowid

        return jsonify({
            "id": quote_id,
            "quote": quote,
            "author": author,
            "saved_at": saved_at
        }), 200
    except requests.RequestException:
        return jsonify({"error": "Could not reach the quote API. Check your internet connection and try again."}), 502
    except ValueError:
        return jsonify({"error": "Could not read the quote API response."}), 502

@app.get("/api/history")
def quote_history():
    with get_db() as conn:
        rows = conn.execute(
            "SELECT id, quote, author, saved_at FROM quote_history ORDER BY id DESC LIMIT 50"
        ).fetchall()
    return jsonify([dict(row) for row in rows])

if __name__ == "__main__":
    initialize_db()
    app.run(debug=True)
