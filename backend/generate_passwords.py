from werkzeug.security import generate_password_hash
import mysql.connector

# Generate correct hashes
admin_hash = generate_password_hash('admin123')
student_hash = generate_password_hash('student123')

print("✅ ADMIN HASH (admin123):", admin_hash)
print("✅ STUDENT HASH (student123):", student_hash)

# Connect to MySQL and insert
try:
    conn = mysql.connector.connect(
        host='localhost',
        user='root',
        password='root',  # Change this to your MySQL password
        database='hostel_recommendation'
    )
    
    cursor = conn.cursor()
    
    # Clear existing users
    cursor.execute("DELETE FROM users")
    
    # Insert new users with correct hashes
    cursor.execute("""INSERT INTO users (name, email, password_hash, role) VALUES (%s, %s, %s, %s),(%s, %s, %s, %s)""",
                   ('Admin User', 'admin@hostel.com', admin_hash, 'admin',
        'John Student', 'student@hostel.com', student_hash, 'student'))
    
    conn.commit()
    print("✅ Users inserted successfully!")
    
except Exception as e:
    print("❌ Error:", e)
finally:
    if conn.is_connected():
        cursor.close()
        conn.close()