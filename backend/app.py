"""LuminaVenues Flask application factory and local runner."""

from __future__ import annotations

from flask import Flask
from flask_cors import CORS

from backend.config.settings import Settings
from backend.db.mysql_client import MySQLClient
from backend.routes.catalog import catalog_bp
from backend.routes.health import health_bp
from backend.routes.layouts import layouts_bp
from backend.routes.quote import quote_bp
from backend.routes.venues import venues_bp


def create_app(db_client: MySQLClient | None = None, auto_init_db: bool | None = None) -> Flask:
    settings = Settings.from_env()
    app = Flask(__name__)
    CORS(app)

    client = db_client or MySQLClient(settings)
    should_init = settings.mysql_auto_init if auto_init_db is None else auto_init_db
    if should_init and db_client is None:
        client.init_schema_and_seed()

    app.config["SETTINGS"] = settings
    app.config["DB_CLIENT"] = client

    app.register_blueprint(health_bp)
    app.register_blueprint(venues_bp)
    app.register_blueprint(catalog_bp)
    app.register_blueprint(layouts_bp)
    app.register_blueprint(quote_bp)

    return app


if __name__ == "__main__":
    settings = Settings.from_env()
    application = create_app()
    application.run(host="0.0.0.0", port=settings.flask_port, debug=settings.flask_debug)
