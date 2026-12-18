# 🏡 Patil Properties

### Premium Real Estate Platform

Patil Properties is a modern real estate web application designed to help customers explore properties, find their dream homes, and submit property enquiries. It also provides a secure admin panel to manage property listings and customer enquiries.

## ✨ Features

### Customer Features
- Premium and responsive homepage.
- Browse available properties.
- Search properties by location.
- Filter properties by Buy and Rent.
- View detailed property information.
- Submit property enquiries.
- Responsive design for mobile and desktop.

### Admin Features
- Secure admin authentication using JWT.
- Admin dashboard.
- Add, update and delete property listings.
- View customer enquiries.
- Search and filter enquiries.
- Update enquiry status.

## 🛠️ Tech Stack

| Technology | Purpose |
|---|---|
| React 19 | Frontend |
| Vite | Frontend build tool |
| Tailwind CSS | Styling |
| JavaScript | Frontend development |
| Python | Backend |
| Flask | REST API |
| Flask-SQLAlchemy | Database ORM |
| Flask-Migrate | Database migrations |
| PostgreSQL | Database |
| Neon | Cloud database |
| JWT | Admin authentication |
| Axios | API communication |

## 📁 Project Structure

```text
patil-properties/
│
├── backend/
│   ├── app/
│   │   ├── routes/
│   │   ├── __init__.py
│   │   ├── extensions.py
│   │   └── models.py
│   │
│   ├── migrations/
│   ├── config.py
│   ├── create_admin.py
│   ├── run.py
│   ├── seed_properties.py
│   └── requirements.txt
│
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── components/
│   │   ├── pages/
│   │   ├── services/
│   │   ├── App.jsx
│   │   └── index.css
│   ├── package.json
│   └── vite.config.js
│
├── .gitignore
└── README.md
```

## 🚀 Getting Started

### 1. Clone the Repository

```bash
git clone https://github.com/YOUR_USERNAME/patil-properties.git
cd patil-properties
```

### 2. Backend Setup

```bash
cd backend
python -m venv .venv
```

Activate the virtual environment on Windows:

```powershell
.\.venv\Scripts\Activate.ps1
```

Install dependencies:

```bash
pip install -r requirements.txt
```

Configure your environment variables in `backend/.env` using the variable names required by `backend/config.py`.

Run database migrations:

```bash
flask db upgrade
```

Create an admin account:

```bash
python create_admin.py
```

Start the backend:

```bash
python run.py
```

Backend URL: `http://127.0.0.1:5000`

### 3. Frontend Setup

Open another terminal:

```bash
cd frontend
npm install
```

Start the development server:

```bash
npm run dev
```

Frontend URL: `http://localhost:5173`

## 🔐 Security

- Environment variables are excluded from Git.
- Admin passwords are stored as secure password hashes.
- Admin APIs are protected using JWT authentication.
- Sensitive credentials must never be committed to GitHub.

## 📸 Application Modules

- Home
- Properties
- Property Details
- About
- Contact
- Admin Login
- Admin Dashboard
- Property Management
- Customer Enquiry Management

## 📌 Project Status

**Core development completed.**

- Frontend and backend integration completed.
- Neon PostgreSQL integration completed.
- Admin authentication completed.
- Property CRUD completed.
- Customer enquiry management completed.
- Responsive UI tested.
- Production frontend build successful.

## 👨‍💻 Developer

**Devesh Patil**

GitHub: https://github.com/YOUR_USERNAME

---

*Patil Properties — Finding the right property, made simple.*


