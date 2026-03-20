from flask import Flask, request, jsonify, send_from_directory
from flask_cors import CORS
from flask_jwt_extended import JWTManager, create_access_token
from config import Config
from models import db, User, Hostel
from flask import jsonify
from flask_jwt_extended import jwt_required, get_jwt_identity
from models import Hostel, User  # make sure you import your models
from app import db  # your SQLAlchemy instance
import os

# Initialize Flask app
app = Flask(__name__, static_folder='../frontend', static_url_path='')
app.config.from_object(Config)

# Initialize extensions
db.init_app(app)
jwt = JWTManager(app)
CORS(app, resources={r"/*": {"origins": "*"}})

# Create tables
with app.app_context():
    db.create_all()

# ================= FRONTEND ROUTES =================

@app.route('/')
@app.route('/index.html')
def serve_index():
    return send_from_directory('../frontend', 'index.html')

@app.route('/login.html')
def serve_login():
    return send_from_directory('../frontend', 'login.html')

@app.route('/register.html')
def serve_register():
    return send_from_directory('../frontend', 'register.html')

@app.route('/admin-dashboard.html')
def serve_admin_dashboard():
    return send_from_directory('../frontend', 'admin-dashboard.html')

@app.route('/admin-add-hostel.html')
def serve_admin_add_hostel():
    return send_from_directory('../frontend', 'admin-add-hostel.html')

@app.route('/student-dashboard.html')
def serve_student_dashboard():
    return send_from_directory('../frontend', 'student-dashboard.html')

# ================= API ROUTES =================

# 1. REGISTER
@app.route('/register', methods=['POST'])
def register():
    try:
        data = request.get_json()

        if not data:
            return jsonify({'error': 'No data provided'}), 400

        required_fields = ['name', 'email', 'password', 'role']
        for field in required_fields:
            if not data.get(field):
                return jsonify({'error': f'{field} is required'}), 400

        # Check if user exists
        if User.query.filter_by(email=data['email']).first():
            return jsonify({'error': 'Email already registered'}), 400

        # Create user (PLAIN PASSWORD)
        user = User(
            name=data['name'],
            email=data['email'],
            role=data['role'],
            password_hash=data['password']
        )

        db.session.add(user)
        db.session.commit()

        return jsonify({
            'success': True,
            'message': 'Registration successful! Please login.'
        }), 201

    except Exception as e:
        return jsonify({'error': str(e)}), 500


# 2. LOGIN
@app.route('/login', methods=['POST'])
def login():
    try:
        data = request.get_json()

        if not data:
            return jsonify({'error': 'No data provided'}), 400

        email = data.get('email')
        password = data.get('password')

        if not email or not password:
            return jsonify({'error': 'Email and password required'}), 400

        user = User.query.filter_by(email=email).first()

        # ✅ USE MODEL METHOD (clean)
        if user and user.check_password(password):
            access_token = create_access_token(identity=user.id)

            return jsonify({
                'success': True,
                'token': access_token,
                'user': user.to_dict()
            }), 200

        return jsonify({'error': 'Invalid email or password'}), 401

    except Exception as e:
        return jsonify({'error': 'Login failed'}), 500


# 3. PROFILE
@app.route('/api/profile', methods=['GET'])
@jwt_required()
def profile():
    current_user_id = get_jwt_identity()
    user = User.query.get(current_user_id)

    return jsonify({
        'success': True,
        'user': user.to_dict()
    })


# 4. GET HOSTELS
@app.route('/api/hostels', methods=['GET'])
@jwt_required()
def get_hostels():
    current_user_id = get_jwt_identity()


# 5. ADD HOSTEL (ADMIN)
@app.route('/api/admin/hostels', methods=['POST'])
@jwt_required()
def add_hostel(current_user_id):
    try:
        data = request.get_json()

        required_fields = ['name', 'location', 'price_per_month']
        for field in required_fields:
            if not data.get(field):
                return jsonify({'error': f'{field} is required'}), 400

        hostel = Hostel(
            name=data['name'],
            location=data['location'],
            price_per_month=float(data['price_per_month']),
            available_rooms=data.get('available_rooms', 0),
            facilities=data.get('facilities', []),
            rating=float(data.get('rating', 0.0)),
            contact_phone=data.get('contact_phone'),
            contact_email=data.get('contact_email'),
            description=data.get('description'),
            image_url=data.get('image_url'),
            created_by=current_user_id
        )

        db.session.add(hostel)
        db.session.commit()

        return jsonify({
            'success': True,
            'message': 'Hostel added successfully!',
            'hostel': hostel.to_dict()
        }), 201

    except Exception as e:
        return jsonify({'error': str(e)}), 500


# 6. DELETE HOSTEL
@app.route('/api/admin/hostels/<int:hostel_id>', methods=['DELETE'])
@jwt_required()
def delete_hostel(current_user_id, hostel_id):
    try:
        hostel = Hostel.query.get_or_404(hostel_id)
        db.session.delete(hostel)
        db.session.commit()

        return jsonify({
            'success': True,
            'message': 'Hostel deleted successfully!'
        })

    except Exception as e:
        return jsonify({'error': str(e)}), 500


# 7. GET SINGLE HOSTEL
@app.route('/api/hostels/<int:hostel_id>', methods=['GET'])
def get_hostel_details(hostel_id):
    try:
        hostel = Hostel.query.get_or_404(hostel_id)
        return jsonify({'success': True, 'hostel': hostel.to_dict()})
    except:
        return jsonify({'error': 'Hostel not found'}), 404


# ✅ Admin-only stats route
@app.route('/api/admin/stats', methods=['GET'])
@jwt_required()  # ensures a valid token
def admin_stats():
    try:
        # ✅ Get current user from token
        current_user_id = get_jwt_identity()
        user = User.query.get(current_user_id)

        if user.role != 'admin':
            return jsonify({'success': False, 'message': 'Admin only'}), 403

        # ✅ Fetch stats
        total_hostels = Hostel.query.count()
        avg_rating = db.session.query(db.func.avg(Hostel.rating)).scalar() or 0

        return jsonify({
            'success': True,
            'stats': {
                'total_hostels': total_hostels,
                'avg_rating': round(float(avg_rating), 1)
            }
        })

    except Exception as e:
        return jsonify({'success': False, 'error': str(e)}), 500

# 9. LOGOUT
@app.route('/api/logout', methods=['POST'])
def logout():
    return jsonify({'success': True, 'message': 'Logged out successfully'})


# ================= RUN =================
if __name__ == '__main__':
    app.run(debug=True, host='0.0.0.0', port=5000)
