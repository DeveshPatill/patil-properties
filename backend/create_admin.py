
from getpass import getpass

from app import create_app
from app.extensions import db
from app.models import Admin
from werkzeug.security import generate_password_hash


app = create_app()

with app.app_context():
    print("\n=== PATIL PROPERTIES ADMIN SETUP ===\n")

    username = input("Enter admin username: ").strip()
    email = input("Enter admin email: ").strip().lower()
    password = getpass("Enter admin password: ")
    confirm_password = getpass("Confirm admin password: ")

    if not username or not email:
        print("\nUsername and email are required.")
        raise SystemExit(1)

    if len(password) < 12:
        print("\nPassword must contain at least 12 characters.")
        raise SystemExit(1)

    if password != confirm_password:
        print("\nPasswords do not match.")
        raise SystemExit(1)

    existing_admin = Admin.query.filter(
        (Admin.username == username) |
        (Admin.email == email)
    ).first()

    if existing_admin:
        print("\nAn admin with this username or email already exists.")
        raise SystemExit(1)

    admin = Admin(
        username=username,
        email=email,
        password_hash=generate_password_hash(password)
    )

    try:
        db.session.add(admin)
        db.session.commit()

        print("\nAdmin account created successfully!")
        print(f"Username: {admin.username}")
        print(f"Email: {admin.email}")

    except Exception:
        db.session.rollback()
        print("\nUnable to create admin account.")
        raise
