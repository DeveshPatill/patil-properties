from flask import Blueprint, jsonify

health_bp = Blueprint("health", __name__)


@health_bp.route("/health", methods=["GET"])
def health_check():
    return jsonify({
        "success": True,
        "message": "Patil Properties API is running",
        "status": "healthy"
    }), 200
