
from flask import Blueprint, request, jsonify
from app.extensions import db
from app.models import Enquiry, Property

enquiry_bp = Blueprint("enquiries", __name__)


@enquiry_bp.route("/enquiries", methods=["POST"])
def create_enquiry():
    data = request.get_json(silent=True) or {}

    required_fields = [
        "name",
        "email",
        "phone",
        "requirement",
        "message"
    ]

    missing_fields = [
        field for field in required_fields
        if not isinstance(data.get(field), str)
        or not data[field].strip()
    ]

    if missing_fields:
        return jsonify({
            "success": False,
            "message": "Please provide all required fields",
            "missing_fields": missing_fields
        }), 400

    property_id = data.get("property_id")

    if property_id is not None:
        if (
            isinstance(property_id, bool)
            or not isinstance(property_id, int)
            or property_id <= 0
        ):
            return jsonify({
                "success": False,
                "message": "Invalid property_id"
            }), 400

        if db.session.get(Property, property_id) is None:
            return jsonify({
                "success": False,
                "message": "Property not found"
            }), 404

    enquiry = Enquiry(
        name=data["name"].strip(),
        email=data["email"].strip(),
        phone=data["phone"].strip(),
        requirement=data["requirement"].strip(),
        message=data["message"].strip(),
        property_id=property_id
    )

    try:
        db.session.add(enquiry)
        db.session.commit()

        return jsonify({
            "success": True,
            "message": "Enquiry submitted successfully",
            "enquiry": enquiry.to_dict()
        }), 201

    except Exception:
        db.session.rollback()
        enquiry_bp.logger.exception("Failed to save customer enquiry")

        return jsonify({
            "success": False,
            "message": "Unable to save enquiry"
        }), 500
