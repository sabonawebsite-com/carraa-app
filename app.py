from flask import Flask, request, jsonify, render_template
import sqlite3

app = Flask(__name__)
DB_NAME = "users.db"


def get_db():
    conn = sqlite3.connect(DB_NAME)
    conn.row_factory = sqlite3.Row
    return conn


def init_db():
    conn = get_db()
    conn.execute("""
        CREATE TABLE IF NOT EXISTS users (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            name TEXT NOT NULL,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        )
    """)

    # Add id_number column if it doesn't exist yet (for databases created
    # by an earlier version of this app).
    existing_columns = [row["name"] for row in conn.execute("PRAGMA table_info(users)")]
    if "id_number" not in existing_columns:
        conn.execute("ALTER TABLE users ADD COLUMN id_number TEXT")

    # Normalize blank strings to NULL so old rows don't collide on the
    # unique index below (SQLite treats each NULL as distinct, but two
    # empty strings '' would count as a duplicate).
    conn.execute("UPDATE users SET id_number = NULL WHERE id_number = ''")
    conn.commit()

    # Enforce that id_number is unique across users (NULL/blank values are
    # exempt from this, since SQLite treats each NULL as distinct).
    try:
        conn.execute("CREATE UNIQUE INDEX IF NOT EXISTS idx_users_id_number ON users(id_number)")
    except sqlite3.IntegrityError:
        print(
            "WARNING: could not enforce unique id_number - your existing "
            "database already has duplicate ID numbers. Resolve those "
            "duplicates manually, then restart the app."
        )

    # Enforce that each name can only be registered once (case-insensitive,
    # so "John Doe" and "john doe" count as the same person).
    try:
        conn.execute(
            "CREATE UNIQUE INDEX IF NOT EXISTS idx_users_name ON users(name COLLATE NOCASE)"
        )
    except sqlite3.IntegrityError:
        print(
            "WARNING: could not enforce unique name - your existing "
            "database already has duplicate names. Resolve those "
            "duplicates manually, then restart the app."
        )

    conn.commit()
    conn.close()


@app.route("/")
def index():
    return render_template("index.html")


@app.route("/save_name", methods=["POST"])
def save_name():
    data = request.get_json(silent=True) or {}
    name = data.get("name", "").strip()
    id_number = data.get("id_number", "").strip() or None

    if not name:
        return jsonify({"status": "error", "message": "Name is required"}), 400

    conn = get_db()

    existing = conn.execute(
        "SELECT id FROM users WHERE name = ? COLLATE NOCASE", (name,)
    ).fetchone()
    if existing:
        conn.close()
        return jsonify({"status": "error", "message": f"'{name}' is already registered"}), 409

    try:
        conn.execute(
            "INSERT INTO users (name, id_number) VALUES (?, ?)",
            (name, id_number)
        )
        conn.commit()
    except sqlite3.IntegrityError:
        conn.close()
        return jsonify({"status": "error", "message": f"ID '{id_number}' is already registered"}), 409
    conn.close()

    return jsonify({"status": "ok", "message": f"Saved '{name}' to the database"})


@app.route("/search_user", methods=["GET"])
def search_user():
    name = request.args.get("name", "").strip()

    if not name:
        return jsonify({"status": "error", "message": "Enter a name to search"}), 400

    conn = get_db()
    matches = conn.execute(
        "SELECT id, name, id_number, created_at FROM users WHERE name LIKE ? ORDER BY id DESC",
        (f"%{name}%",)
    ).fetchall()
    conn.close()

    exists = len(matches) > 0
    return jsonify({
        "status": "ok",
        "exists": exists,
        "count": len(matches),
        "matches": [dict(row) for row in matches]
    })


@app.route("/delete_user/<int:user_id>", methods=["DELETE", "POST"])
def delete_user(user_id):
    conn = get_db()
    user = conn.execute("SELECT id FROM users WHERE id = ?", (user_id,)).fetchone()

    if not user:
        conn.close()
        return jsonify({"status": "error", "message": f"No user with id {user_id}"}), 404

    conn.execute("DELETE FROM users WHERE id = ?", (user_id,))
    conn.commit()
    conn.close()

    return jsonify({"status": "ok", "message": f"Deleted user {user_id}"})


@app.route("/registered_count", methods=["GET"])
def registered_count():
    conn = get_db()
    count = conn.execute("SELECT COUNT(*) AS total FROM users").fetchone()["total"]
    conn.close()
    return jsonify({"status": "ok", "count": count})


@app.route("/users", methods=["GET"])
def list_users():
    conn = get_db()
    rows = conn.execute(
        "SELECT id, name, id_number, created_at FROM users ORDER BY id DESC"
    ).fetchall()
    conn.close()
    return jsonify([dict(row) for row in rows])


if __name__ == "__main__":
    init_db()
    app.run(debug=True)