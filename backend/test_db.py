
from app import create_app
from app.extensions import db

app = create_app()

with app.app_context():
    try:
        with db.engine.connect() as connection:
            result = connection.exec_driver_sql("SELECT 1")
            print("Neon PostgreSQL connection successful!")
            print("Database test result:", result.scalar())

    except Exception as error:
        print("Database connection failed!")
        print(error)
