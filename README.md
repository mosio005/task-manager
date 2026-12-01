# Task Manager API

A task management web application built with Django and Django REST Framework. Users can manage their personal tasks, track progress, add comments, and monitor task status changes through a REST API and a simple web interface.

## Features

- User registration and authentication using JWT
- Create, retrieve, update, and delete tasks
- User-specific task ownership and permissions
- Task status management (`To Do`, `In Progress`, `Done`)
- Task priority management (`Low`, `Medium`, `High`)
- Due dates and expired task detection
- Search tasks by title and description
- Filtering tasks by status, priority, and expiration
- Ordering tasks
- Task comments
- Task status history tracking
- Django REST Framework API
- Web interface built with Django Templates, HTML, CSS, and JavaScript

## Tech Stack

- Python
- Django
- Django REST Framework
- Simple JWT
- django-filter
- SQLite
- HTML
- CSS
- JavaScript
- Git

## Project Structure

```text
task_manager_api/
├── config/
│   ├── settings.py
│   ├── urls.py
│   └── ...
├── accounts/
│   ├── models.py
│   ├── serializers.py
│   ├── views.py
│   └── ...
├── tasks/
│   ├── models.py
│   ├── serializers.py
│   ├── views.py
│   ├── permissions.py
│   ├── filters.py
│   ├── tests/
│   ├── templates/
│   └── static/
├── manage.py
└── README.md
```

## Installation

### 1. Clone the repository

```bash
git clone https://github.com/mosio005/task-manager.git
cd task-manager
```

### 2. Create a virtual environment

```bash
python3 -m venv venv
```

Activate it:

**Linux / macOS**

```bash
source venv/bin/activate
```

**Windows**

```bash
venv\Scripts\activate
```

### 3. Install dependencies

```bash
pip install Django djangorestframework djangorestframework-simplejwt django-filter
```

### 4. Apply migrations

```bash
python manage.py migrate
```

### 5. Create an admin user (optional)

```bash
python manage.py createsuperuser
```

### 6. Run the development server

```bash
python manage.py runserver
```

The application will be available at:

```text
http://127.0.0.1:8000/
```

## Authentication

Authentication is implemented using JSON Web Tokens (JWT).

### Register

```http
POST /api/accounts/register/
```

### Obtain JWT Token

```http
POST /api/accounts/token/
```

### Refresh JWT Token

```http
POST /api/accounts/token/refresh/
```

Authenticated requests should include the access token:

```http
Authorization: Bearer <access_token>
```

## API Endpoints

### Tasks

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/tasks/tasks/` | List user's tasks |
| POST | `/api/tasks/tasks/` | Create a task |
| GET | `/api/tasks/tasks/{id}/` | Retrieve a task |
| PUT | `/api/tasks/tasks/{id}/` | Update a task |
| PATCH | `/api/tasks/tasks/{id}/` | Partially update a task |
| DELETE | `/api/tasks/tasks/{id}/` | Delete a task |

### Comments

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/tasks/comments/` | List comments |
| POST | `/api/tasks/comments/` | Create a comment |
| GET | `/api/tasks/comments/{id}/` | Retrieve a comment |
| PUT/PATCH | `/api/tasks/comments/{id}/` | Update a comment |
| DELETE | `/api/tasks/comments/{id}/` | Delete a comment |

### Task Filtering

Tasks can be filtered using query parameters.

Examples:

```http
/api/tasks/tasks/?status=todo
/api/tasks/tasks/?status=todo,in_progress
/api/tasks/tasks/?priority=high
/api/tasks/tasks/?is_expired=true
```

### Search

Search tasks by title or description:

```http
/api/tasks/tasks/?search=meeting
```

### Ordering

Order tasks using supported ordering fields:

```http
/api/tasks/tasks/?ordering=due_date
/api/tasks/tasks/?ordering=-created_at
/api/tasks/tasks/?ordering=priority
```

## Permissions

- Users must be authenticated to access protected endpoints.
- Users can only access and manage their own tasks.
- Users cannot access other users' tasks or comments.
- Task ownership is automatically assigned to the authenticated user when creating a task.

## Testing

The project includes automated tests for API functionality, authentication, permissions, task management, comments, and related features.

Run tests using:

```bash
python manage.py test
```

## Frontend

The project includes a web interface built with Django Templates, HTML, CSS, and JavaScript.

The frontend provides:

- Login and registration pages
- Task dashboard
- Task search and filtering
- Task creation
- Task details
- Task editing and deletion
- Comments
- Task status history

## Database

SQLite is used as the database for development.

## License

This project was developed as a personal portfolio project.
