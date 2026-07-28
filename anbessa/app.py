from flask import Flask, request, jsonify, send_from_directory, send_file
import json
import os
import io

app = Flask(__name__)

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
EMPLOYEE_FILE = os.path.join(BASE_DIR, 'employee.json')
EMPLOYEE_PHOTOS_DIR = os.path.join(BASE_DIR, 'employee_photos')

USERS_FILE = os.path.join(BASE_DIR, 'users.json')  # stores users created via the ID card form


# ---------- helpers ----------

def load_employees():
    """Load the employee directory (separate from users.json)."""
    if not os.path.exists(EMPLOYEE_FILE):
        return []
    with open(EMPLOYEE_FILE, 'r', encoding='utf-8') as f:
        return json.load(f)


def load_users():
    if not os.path.exists(USERS_FILE):
        return []
    with open(USERS_FILE, 'r', encoding='utf-8') as f:
        return json.load(f)


def save_users(users):
    with open(USERS_FILE, 'w', encoding='utf-8') as f:
        json.dump(users, f, indent=2)


def next_user_id(users):
    return (max([u.get('id', 0) for u in users]) + 1) if users else 1


# ---------- NEW: employee directory search (with real photo) ----------

@app.route('/search_employee')
def search_employee():
    """
    Search employee.json by (partial, case-insensitive) name.
    Returns each match's name + a URL to their real saved photo.
    """
    name = request.args.get('name', '').strip().lower()
    if not name:
        return jsonify({'status': 'error', 'message': 'Please provide a name to search.'})

    employees = load_employees()
    matches = [e for e in employees if name in e.get('name', '').lower()]

    result = []
    for e in matches:
        photo_file = e.get('photo', '')
        photo_url = ''
        if photo_file:
            photo_path = os.path.join(EMPLOYEE_PHOTOS_DIR, photo_file)
            if os.path.exists(photo_path):
                # real photo saved on disk -> serve it via /employee_photos/<file>
                photo_url = f'/employee_photos/{photo_file}'
            else:
                # no real photo on disk yet -> fall back to a generated placeholder
                photo_url = f'/employee_photo_placeholder?name={e.get("name", "")}'

        result.append({
            'employee_id': e.get('employee_id', ''),
            'name': e.get('name', ''),
            'department': e.get('department', ''),
            'photo': photo_url
        })

    return jsonify({
        'status': 'ok',
        'exists': len(result) > 0,
        'count': len(result),
        'matches': result
    })


@app.route('/employee_photos/<path:filename>')
def employee_photos(filename):
    """Serve the real employee photo file saved in employee_photos/."""
    return send_from_directory(EMPLOYEE_PHOTOS_DIR, filename)


@app.route('/employee_photo_placeholder')
def employee_photo_placeholder():
    """Simple generated SVG placeholder shown only when a real photo file is missing."""
    name = request.args.get('name', '?')
    initials = ''.join([p[0].upper() for p in name.split()][:2]) or '?'
    svg = f'''<svg xmlns="http://www.w3.org/2000/svg" width="80" height="80">
        <rect width="80" height="80" fill="#334155"/>
        <text x="50%" y="50%" fill="#f8fafc" font-size="28" font-family="Inter, sans-serif"
              text-anchor="middle" dominant-baseline="central">{initials}</text>
    </svg>'''
    return send_file(io.BytesIO(svg.encode()), mimetype='image/svg+xml')


# ---------- existing endpoints used by the page (registered users / ID cards) ----------

@app.route('/save_name', methods=['POST'])
def save_name():
    data = request.get_json(force=True) or {}
    name = (data.get('name') or '').strip()
    id_number = (data.get('id_number') or '').strip()

    if not name:
        return jsonify({'status': 'error', 'message': 'Name is required.'})

    users = load_users()
    new_user = {'id': next_user_id(users), 'name': name, 'id_number': id_number}
    users.append(new_user)
    save_users(users)

    return jsonify({'status': 'ok', 'message': f'Saved {name} successfully.'})


@app.route('/users')
def users():
    return jsonify(load_users())


@app.route('/delete_user/<int:user_id>', methods=['DELETE'])
def delete_user(user_id):
    users_list = load_users()
    users_list = [u for u in users_list if u.get('id') != user_id]
    save_users(users_list)
    return jsonify({'status': 'ok'})


@app.route('/registered_count')
def registered_count():
    return jsonify({'count': len(load_users())})


@app.route('/search_user')
def search_user():
    """Search among users who generated ID cards (users.json) — unchanged behavior."""
    name = request.args.get('name', '').strip().lower()
    if not name:
        return jsonify({'status': 'error', 'message': 'Please provide a name to search.'})

    users_list = load_users()
    matches = [u for u in users_list if name in u.get('name', '').lower()]

    return jsonify({
        'status': 'ok',
        'exists': len(matches) > 0,
        'count': len(matches),
        'matches': matches
    })


if __name__ == '__main__':
    app.run(debug=True)