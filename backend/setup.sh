#!/bin/bash
# LearnFlow LMS - Backend Setup Script
# Run from: lms-project/backend/

set -e

echo "🔧 Setting up LearnFlow Backend..."

# 1. Create virtual environment
python3 -m venv venv
source venv/bin/activate

# 2. Install dependencies
pip install -r requirements.txt

# 3. Run migrations
python manage.py makemigrations users
python manage.py makemigrations courses
python manage.py migrate

# 4. Create superuser (optional - press Ctrl+C to skip)
echo ""
echo "📌 Create admin superuser? (Ctrl+C to skip)"
python manage.py createsuperuser || true

echo ""
echo "✅ Backend ready! Run with:"
echo "   source venv/bin/activate"
echo "   python manage.py runserver"
