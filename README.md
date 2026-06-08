# LearnFlow LMS

A simple Learning Management System built with Django REST Framework + React.

---

## Project Structure

```
lms-project/
├── backend/                  ← Django REST Framework API
│   ├── apps/
│   │   ├── users/            ← User model, auth (register/login)
│   │   └── courses/          ← Course, Chapter, Enrollment models
│   ├── lms_api/
│   │   ├── settings.py
│   │   └── urls.py
│   ├── manage.py
│   ├── requirements.txt
│   └── setup.sh
│
└── frontend/                 ← React app
    ├── public/
    │   └── index.html
    └── src/
        ├── components/
        │   ├── auth/
        │   ├── chapters/
        │   │   ├── PlateEditor.js    ← Rich text editor
        │   │   └── CreateChapterModal.js
        │   ├── courses/
        │   │   ├── CourseCard.js
        │   │   └── CreateCourseModal.js
        │   └── layout/
        │       ├── Navbar.js
        │       └── Toast.js
        ├── contexts/
        │   └── AuthContext.js        ← JWT auth state
        ├── pages/
        │   ├── LoginPage.js
        │   ├── RegisterPage.js
        │   ├── DashboardPage.js
        │   ├── CoursesPage.js
        │   ├── CourseDetailPage.js
        │   ├── ChapterPage.js        ← Reading view
        │   └── ChapterEditorPage.js  ← Instructor editor
        ├── services/
        │   └── api.js                ← Axios API calls
        ├── App.js
        └── index.js
```

---

## Setup Instructions

### Prerequisites
- Python 3.9+
- Node.js 16+
- npm or yarn

---

### 1. Backend Setup

Open a terminal and run:

```bash
cd lms-project/backend

# Create and activate virtual environment
python3 -m venv venv

# On macOS/Linux:
source venv/bin/activate

# On Windows:
venv\Scripts\activate

# Install Python packages
pip install -r requirements.txt

# Create database tables
python manage.py makemigrations users
python manage.py makemigrations courses
python manage.py migrate

# (Optional) Create an admin account
python manage.py createsuperuser

# Start the server
python manage.py runserver
```

The API will be available at: **http://localhost:8000**

You can visit http://localhost:8000/admin/ to manage data via Django admin.

---

### 2. Frontend Setup

Open a **second terminal** and run:

```bash
cd lms-project/frontend

# Install Node packages
npm install

# Start the dev server
npm start
```

The app will open at: **http://localhost:3000**

---

## How to Use

### As an Instructor
1. Go to http://localhost:3000/register
2. Enter your details and select **"Instructor"**
3. After login, click **"+ New Course"** on the Dashboard
4. Open your course → click **"+ Add Chapter"**
5. Click **"Edit"** on a chapter to open the rich text editor
6. Toggle the chapter **Public/Private** in the editor
7. Save your changes

### As a Student
1. Register a new account and select **"Student"**
2. Browse courses at http://localhost:3000/courses
3. Click **"View Course"** then **"Enroll Now"**
4. Read chapters marked as **Public**

---

## API Endpoints

### Auth
| Method | URL | Description |
|--------|-----|-------------|
| POST | /api/auth/register/ | Register new user |
| POST | /api/auth/login/ | Login (get JWT tokens) |
| GET | /api/auth/me/ | Get current user |

### Courses
| Method | URL | Description |
|--------|-----|-------------|
| GET | /api/courses/ | List all courses |
| POST | /api/courses/create/ | Create course (instructor) |
| GET | /api/courses/mine/ | My courses |
| GET | /api/courses/{id}/ | Course details |
| PATCH | /api/courses/{id}/ | Update course |
| DELETE | /api/courses/{id}/ | Delete course |
| POST | /api/courses/{id}/enroll/ | Enroll in course |
| DELETE | /api/courses/{id}/enroll/ | Unenroll |

### Chapters
| Method | URL | Description |
|--------|-----|-------------|
| GET | /api/courses/{id}/chapters/ | List chapters |
| POST | /api/courses/{id}/chapters/ | Create chapter |
| GET | /api/courses/{id}/chapters/{id}/ | Get chapter |
| PATCH | /api/courses/{id}/chapters/{id}/ | Update chapter |
| DELETE | /api/courses/{id}/chapters/{id}/ | Delete chapter |

---

## Key Design Decisions

- **SQLite** is used for simplicity. For production, switch to PostgreSQL in `settings.py`.
- **JWT tokens** are stored in `localStorage`. The API client auto-refreshes expired tokens.
- **Chapter content** is stored as JSON.
- **CORS** is set to allow all origins in development. Restrict this in production.

---

## Common Issues

**"Module not found" errors in frontend?**
```bash
cd frontend && npm install
```

**"No module named django" errors?**
```bash
source venv/bin/activate   # Make sure virtualenv is active
```

**Port already in use?**
```bash
# Backend on a different port:
python manage.py runserver 8001

# Then update frontend/src/services/api.js line 3:
# const API_BASE = 'http://localhost:8001/api';
```
