#!/usr/bin/env python3
"""
Run the Flask development server
"""
from app import app, db

print("🚀 Starting Hostel Recommendation Backend...")
print("📊 Creating database tables...")

with app.app_context():
    db.create_all()
    print("✅ Database tables created!")

print("\n🌐 Backend will be available at:")
print("   http://localhost:5000")
print("   http://127.0.0.1:5000")
print("\n📱 Frontend URLs:")
print("   http://localhost:5000/ (Home)")
print("   http://localhost:5000/login.html")
print("   http://localhost:5000/admin-dashboard.html")
print("   http://localhost:5000/student-dashboard.html")

if __name__ == '__main__':
    app.run(debug=True, host='0.0.0.0', port=5000)