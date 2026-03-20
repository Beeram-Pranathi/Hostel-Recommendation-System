import os
from dotenv import load_dotenv

load_dotenv()

class Config:
    SECRET_KEY = os.environ.get('SECRET_KEY') or 'hostel-finder-secret-key-2024'
    
    SQLALCHEMY_DATABASE_URI = 'mysql+pymysql://root:Pranathi%4015@localhost:3306/hostel_recommendation?charset=utf8mb4'
    
    SQLALCHEMY_TRACK_MODIFICATIONS = False
    
    JWT_SECRET_KEY = 'this-is-a-very-secure-jwt-secret-key-123456'
    JWT_ACCESS_TOKEN_EXPIRES = 86400  # 24 hours
