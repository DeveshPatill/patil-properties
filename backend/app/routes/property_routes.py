
from flask import Blueprint, jsonify
from app.models import Property

property_bp = Blueprint("properties", __name__)


@property_bp.route("/properties", methods=["GET"])
def get_properties():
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


@property_bp.route("/properties/<int:property_id>", methods=["GET"])
def get_property(property_id):
    property = Property.query.get(property_id)

    if property is None:
        return jsonify({
            "success": False,
            "message": "Property not found"
        }), 404

    return jsonify({
        "success": True,
        "property": property.to_dict()
    }), 200
