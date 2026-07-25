import sqlite3

DB_NAME = "users.db"


def create_table():
    """Create the users table if it doesn't already exist."""
    conn = sqlite3.connect(DB_NAME)
    cursor = conn.cursor()
    cursor.execute("""
        CREATE TABLE IF NOT EXISTS users (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            name TEXT NOT NULL,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        )
    """)
    conn.commit()
    conn.close()


def save_name(name):
    """Insert a new user name into the database."""
    conn = sqlite3.connect(DB_NAME)
    cursor = conn.cursor()
    cursor.execute("INSERT INTO users (name) VALUES (?)", (name,))
    conn.commit()
    conn.close()
    print(f"Saved '{name}' to the database.")


def get_all_names():
    """Fetch and return all saved users."""
    conn = sqlite3.connect(DB_NAME)
    cursor = conn.cursor()
    cursor.execute("SELECT id, name, created_at FROM users")
    rows = cursor.fetchall()
    conn.close()
    return rows


def delete_name(user_id):
    """Delete a user by id."""
    conn = sqlite3.connect(DB_NAME)
    cursor = conn.cursor()
    cursor.execute("DELETE FROM users WHERE id = ?", (user_id,))
    conn.commit()
    conn.close()
    print(f"Deleted user with id {user_id}.")


if __name__ == "__main__":
    create_table()

    while True:
        print("\n1. Add name")
        print("2. View all names")
        print("3. Delete a name")
        print("4. Exit")
        choice = input("Choose an option: ").strip()

        if choice == "1":
            name = input("Enter name: ").strip()
            if name:
                save_name(name)
            else:
                print("Name cannot be empty.")

        elif choice == "2":
            users = get_all_names()
            if not users:
                print("No users found.")
            else:
                for user_id, name, created_at in users:
                    print(f"[{user_id}] {name}  (added: {created_at})")

        elif choice == "3":
            user_id = input("Enter id to delete: ").strip()
            if user_id.isdigit():
                delete_name(int(user_id))
            else:
                print("Invalid id.")

        elif choice == "4":
            print("Goodbye!")
            break

        else:
            print("Invalid option, try again.")