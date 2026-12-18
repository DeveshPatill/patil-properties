
from functools import wraps
from decimal import Decimal, InvalidOperation

from flask import Blueprint, request, jsonify
from flask_jwt_extended import (
    create_access_token,
    jwt_required,
    get_jwt_identity
)
from werkzeug.security import check_password_hash

from app.extensions import db
from app.models import Admin, Property, Enquiry


admin_bp = Blueprint("admin", __name__)

VALID_LISTING_TYPES = {"buy", "rent"}
VALID_PROPERTY_STATUSES = {"available", "sold", "rented"}

PROPERTY_STRING_LIMITS = {
    "title": 150,
    "location": 200,
    "price_label": 50,
    "image_url": 500
}

INTEGER_FIELDS = {
    "bedrooms",
    "bathrooms",
    "area_sqft"
}

EDITABLE_FIELDS = {
    "title",
    "description",
    "location",
    "price",
    "price_label",
    "listing_type",
    "status",
    "bedrooms",
    "bathrooms",
    "area_sqft",
    "image_url"
}


# ADMIN AUTHENTICATION
def admin_required(function):

    @wraps(function)
    @jwt_required()
    def wrapper(*args, **kwargs):

        admin_id = get_jwt_identity()

        try:
            admin_id = int(admin_id)
        except (TypeError, ValueError):
            return jsonify({
                "success": False,
                "message": "Invalid admin identity."
            }), 401

        admin = db.session.get(Admin, admin_id)

        if not admin:
            return jsonify({
                "success": False,
                "message": "Admin access denied."
            }), 403

        return function(*args, **kwargs)

    return wrapper


# PROPERTY DATA VALIDATION
def validate_property_data(data, partial=False):

    if not isinstance(data, dict):
        return None, "Request body must be a JSON object."

    if partial:
        unknown_fields = set(data.keys()) - EDITABLE_FIELDS

        if unknown_fields:
            return None, "Unknown property field(s): " + ", ".join(
                sorted(unknown_fields)
            )

    required_fields = [
        "title",
        "location",
        "price",
        "listing_type"
    ]

    if not partial:
        for field in required_fields:
            if field not in data:
                return None, f"{field} is required."

    cleaned = {}

    for field, value in data.items():

        if field not in EDITABLE_FIELDS:
            continue

        if field in PROPERTY_STRING_LIMITS:

            if value is None and field in {"price_label", "image_url"}:
                cleaned[field] = None
                continue

            if not isinstance(value, str):
                return None, f"{field} must be text."

            value = value.strip()

            if field in required_fields and not value:
                return None, f"{field} cannot be empty."

            if len(value) > PROPERTY_STRING_LIMITS[field]:
                return None, f"{field} is too long."

            cleaned[field] = value

        elif field == "description":

            if value is not None and not isinstance(value, str):
                return None, "description must be text."

            cleaned[field] = value.strip() if value else None

        elif field == "price":

            try:
                price = Decimal(str(value))

                if not price.is_finite() or price <= 0:
                    return None, "Price must be greater than zero."

                if price > Decimal("9999999999999.99"):
                    return None, "Price is too large."

                cleaned[field] = price

            except (InvalidOperation, ValueError, TypeError):
                return None, "Enter a valid property price."

        elif field in INTEGER_FIELDS:

            if isinstance(value, bool) or not isinstance(value, int):
                return None, f"{field} must be a whole number."

            if value < 0:
                return None, f"{field} cannot be negative."

            cleaned[field] = value

        elif field == "listing_type":

            if not isinstance(value, str):
                return None, "listing_type must be text."

            value = value.strip().lower()

            if value not in VALID_LISTING_TYPES:
                return None, "listing_type must be buy or rent."

            cleaned[field] = value

        elif field == "status":

            if not isinstance(value, str):
                return None, "status must be text."

            value = value.strip().lower()

            if value not in VALID_PROPERTY_STATUSES:
                return None, "Invalid property status."

            cleaned[field] = value

    if not partial:
        cleaned.setdefault("description", None)
        cleaned.setdefault("price_label", None)
        cleaned.setdefault("image_url", None)
        cleaned.setdefault("bedrooms", 0)
        cleaned.setdefault("bathrooms", 0)
        cleaned.setdefault("area_sqft", 0)
        cleaned.setdefault("status", "available")

    return cleaned, None


# ADMIN LOGIN
@admin_bp.route("/admin/login", methods=["POST"])
def admin_login():

    data = request.get_json(silent=True) or {}

    if not isinstance(data, dict):
        return jsonify({
            "success": False,
            "message": "Invalid request body."
        }), 400

    identifier = data.get("identifier", "")
    password = data.get("password", "")

    if not isinstance(identifier, str) or not isinstance(password, str):
        return jsonify({
            "success": False,
            "message": "Invalid login details."
        }), 400

    identifier = identifier.strip()

    if not identifier or not password:
        return jsonify({
            "success": False,
            "message": "Username/email and password are required."
        }), 400

    admin = Admin.query.filter(
        (Admin.username == identifier) |
        (Admin.email == identifier.lower())
    ).first()

    if not admin or not check_password_hash(
        admin.password_hash,
        password
    ):
        return jsonify({
            "success": False,
            "message": "Invalid username/email or password."
        }), 401

    access_token = create_access_token(
        identity=str(admin.id)
    )

    return jsonify({
        "success": True,
        "message": "Admin login successful.",
        "access_token": access_token,
        "admin": admin.to_dict()
    }), 200


# PROTECTED ADMIN PROFILE
@admin_bp.route("/admin/profile", methods=["GET"])
@admin_required
def admin_profile():

    admin_id = int(get_jwt_identity())
    admin = db.session.get(Admin, admin_id)

    return jsonify({
        "success": True,
        "admin": admin.to_dict()
    }), 200


# GET ALL PROPERTIES - ADMIN
@admin_bp.route("/admin/properties", methods=["GET"])
@admin_required
def admin_get_properties():

    properties = Property.query.order_by(
        Property.created_at.desc()
    ).all()

    return jsonify({
        "success": True,
        "count": len(properties),
        "properties": [
            property.to_dict() for property in properties
        ]
    }), 200


# ADD NEW PROPERTY
@admin_bp.route("/admin/properties", methods=["POST"])
@admin_required
def admin_add_property():

    data = request.get_json(silent=True)

    cleaned, error = validate_property_data(data)

    if error:
        return jsonify({
            "success": False,
            "message": error
        }), 400

    try:
        new_property = Property(**cleaned)

        db.session.add(new_property)
        db.session.commit()

        return jsonify({
            "success": True,
            "message": "Property added successfully.",
            "property": new_property.to_dict()
        }), 201

    except Exception:
        db.session.rollback()

        return jsonify({
            "success": False,
            "message": "Unable to add property."
        }), 500


# EDIT PROPERTY
@admin_bp.route(
    "/admin/properties/<int:property_id>",
    methods=["PUT", "PATCH"]
)
@admin_required
def admin_update_property(property_id):

    property = db.session.get(Property, property_id)

    if not property:
        return jsonify({
            "success": False,
            "message": "Property not found."
        }), 404

    data = request.get_json(silent=True)

    cleaned, error = validate_property_data(
        data,
        partial=request.method == "PATCH"
    )

    if error:
        return jsonify({
            "success": False,
            "message": error
        }), 400

    if not cleaned:
        return jsonify({
            "success": False,
            "message": "No property fields provided."
        }), 400

    try:
        for field, value in cleaned.items():
            setattr(property, field, value)

        db.session.commit()

        return jsonify({
            "success": True,
            "message": "Property updated successfully.",
            "property": property.to_dict()
        }), 200

    except Exception:
        db.session.rollback()

        return jsonify({
            "success": False,
            "message": "Unable to update property."
        }), 500


# DELETE PROPERTY
@admin_bp.route(
    "/admin/properties/<int:property_id>",
    methods=["DELETE"]
)
@admin_required
def admin_delete_property(property_id):

    property = db.session.get(Property, property_id)

    if not property:
        return jsonify({
            "success": False,
            "message": "Property not found."
        }), 404

    try:
        # Preserve enquiries when their property is deleted.
        Enquiry.query.filter_by(
            property_id=property_id
        ).update(
            {Enquiry.property_id: None},
            synchronize_session=False
        )

        db.session.delete(property)
        db.session.commit()

        return jsonify({
            "success": True,
            "message": "Property deleted successfully."
        }), 200

    except Exception:
        db.session.rollback()

        return jsonify({
            "success": False,
            "message": "Unable to delete property."
        }), 500


# VALID ENQUIRY STATUSES
VALID_ENQUIRY_STATUSES = {
    "new",
    "contacted",
    "closed"
}


# GET ALL ENQUIRIES - ADMIN
@admin_bp.route("/admin/enquiries", methods=["GET"])
@admin_required
def admin_get_enquiries():

    enquiries = Enquiry.query.order_by(
        Enquiry.created_at.desc()
    ).all()

    enquiry_list = []

    for enquiry in enquiries:

        enquiry_data = enquiry.to_dict()

        # Include related property information.
        if enquiry.property:
            enquiry_data["property"] = {
                "id": enquiry.property.id,
                "title": enquiry.property.title,
                "location": enquiry.property.location
            }
        else:
            enquiry_data["property"] = None

        enquiry_list.append(enquiry_data)

    return jsonify({
        "success": True,
        "count": len(enquiry_list),
        "enquiries": enquiry_list
    }), 200


# UPDATE ENQUIRY STATUS - ADMIN
@admin_bp.route(
    "/admin/enquiries/<int:enquiry_id>",
    methods=["PATCH"]
)
@admin_required
def admin_update_enquiry(enquiry_id):

    enquiry = db.session.get(Enquiry, enquiry_id)

    if not enquiry:
        return jsonify({
            "success": False,
            "message": "Enquiry not found."
        }), 404

    data = request.get_json(silent=True)

    if not isinstance(data, dict):
        return jsonify({
            "success": False,
            "message": "Request body must be a JSON object."
        }), 400

    if set(data.keys()) != {"status"}:
        return jsonify({
            "success": False,
            "message": "Only the status field can be updated."
        }), 400

    status = data.get("status")

    if not isinstance(status, str):
        return jsonify({
            "success": False,
            "message": "Status must be text."
        }), 400

    status = status.strip().lower()

    if status not in VALID_ENQUIRY_STATUSES:
        return jsonify({
            "success": False,
            "message": "Status must be new, contacted or closed."
        }), 400

    try:
        enquiry.status = status

        db.session.commit()

        return jsonify({
            "success": True,
            "message": "Enquiry status updated successfully.",
            "enquiry": enquiry.to_dict()
        }), 200

    except Exception:
        db.session.rollback()

        return jsonify({
            "success": False,
            "message": "Unable to update enquiry status."
        }), 500


