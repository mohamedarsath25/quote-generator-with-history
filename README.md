# Quote Generator with History

Flask application that fetches a random quote from ZenQuotes and saves it to SQLite history.

## Features
- Fetch random quotes from an external API
- Backend API integration using Python `requests`
- Save each retrieved quote and author in SQLite
- Display current quote and up to 50 recent history entries

## Run locally
1. Install Python 3.9+
2. Create a virtual environment: `python -m venv venv`
3. Activate it: Windows `venv\\Scripts\\activate`; macOS/Linux `source venv/bin/activate`
4. Install dependencies: `pip install -r requirements.txt`
5. Run: `python app.py`
6. Visit http://127.0.0.1:5000

Internet access is required to fetch new quotes. The database `quotes.db` is created automatically.
