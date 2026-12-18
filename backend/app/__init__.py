import os

from flask import Flask
from flask_cors import CORS

from config import Config
from app.extensions import db, migrate, jwt
from app.models import Property, Enquiry, Admin

from app.routes.health_routes import health_bp
from app.routes.property_routes import property_bp
from app.routes.enquiry_routes import enquiry_bp
from app.routes.admin_routes import admin_bp


def create_app(config_class=Config):

    app = Flask(__name__)

    app.config.from_object(config_class)

    # Initialize database extensions
    db.init_app(app)
    migrate.init_app(app, db)
    jwt.init_app(app)

    # Allow requests from the React frontend
    frontend_url = os.getenv(
        "FRONTEND_URL",
        "http://localhost:5173"
    )

    CORS(
        app,
        resources={
            r"/api/*": {
                "origins": frontend_url
            }
        }
    )

    # Register API blueprints
    app.register_blueprint(health_bp,url_prefix="/api")
    app.register_blueprint(property_bp, url_prefix="/api")
    app.register_blueprint(enquiry_bp, url_prefix="/api")
    app.register_blueprint(admin_bp, url_prefix="/api")

    return app
