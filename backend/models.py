from flask_sqlalchemy import SQLAlchemy
from datetime import datetime

db = SQLAlchemy()

class User(db.Model):
    __tablename__ = 'users'
    
    id = db.Column(db.Integer, primary_key=True)
    name = db.Column(db.String(100), nullable=False)
    email = db.Column(db.String(100), unique=True, nullable=False, index=True)
    password_hash = db.Column(db.String(255), nullable=False)  # storing plain password
    role = db.Column(db.Enum('admin', 'student'), nullable=False)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)

    # ❌ REMOVE HASHING METHODS
    # def set_password(self, password):
    #     self.password_hash = generate_password_hash(password)

    # def check_password(self, password):
    #     return check_password_hash(self.password_hash, password)

    # ✅ OPTIONAL: simple helper (plain check)
    def check_password(self, password):
        return self.password_hash == password

    def to_dict(self):
        return {
            'id': self.id,
            'name': self.name,
            'email': self.email,
            'role': self.role
        }


class Hostel(db.Model):
    __tablename__ = 'hostels'
    
    id = db.Column(db.Integer, primary_key=True)
    name = db.Column(db.String(200), nullable=False)
    location = db.Column(db.String(200), nullable=False, index=True)
    price_per_month = db.Column(db.Float(precision=2), nullable=False)
    available_rooms = db.Column(db.Integer, default=0)
    facilities = db.Column(db.JSON)
    rating = db.Column(db.Float(precision=2), default=0.0)
    total_reviews = db.Column(db.Integer, default=0)
    contact_phone = db.Column(db.String(20))
    contact_email = db.Column(db.String(100))
    image_url = db.Column(db.String(500))
    description = db.Column(db.Text)
    created_at = db.Column(db.DateTime, default=datetime.utcnow, index=True)
    created_by = db.Column(db.Integer, db.ForeignKey('users.id'), nullable=True)

    def to_dict(self):
        return {
            'id': self.id,
            'name': self.name,
            'location': self.location,
            'price_per_month': float(self.price_per_month),
            'available_rooms': self.available_rooms,
            'facilities': self.facilities or [],
            'rating': float(self.rating),
            'total_reviews': self.total_reviews,
            'contact_phone': self.contact_phone,
            'contact_email': self.contact_email,
            'image_url': self.image_url,
            'description': self.description,
            'created_at': self.created_at.isoformat()
        }
