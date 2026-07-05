from flask import Flask, jsonify
from flask_cors import CORS

from .config import config as config_map


def create_app(config_name="development"):
    app = Flask(__name__)
    app.config.from_object(config_map[config_name])
    CORS(app)

    from .blueprints.translate import translate_bp

    app.register_blueprint(translate_bp)

    @app.get("/health")
    def health():
        return jsonify({"status": "ok"})

    return app
