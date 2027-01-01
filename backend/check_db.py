
import os
from pathlib import Path

import psycopg
from dotenv import load_dotenv

load_dotenv(Path(__file__).resolve().parents[1] / ".env")


def main() -> None:
    url = os.getenv("DATABASE_URL")
    if not url:
        raise SystemExit("DATABASE_URL is missing in .env")

    with psycopg.connect(url, connect_timeout=15) as connection:
        database, version = connection.execute(
            "SELECT current_database(), version()"
        ).fetchone()

    print("Connected to:", database)
    print(version)


if __name__ == "__main__":
    main()