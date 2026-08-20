from sqlalchemy import inspect, text

from app.db.base import Base
from app.db.session import engine
from app.models import JobDescription, MatchResult, Resume, User


def upgrade_existing_schema() -> None:
    """Apply small additive upgrades for databases created by older builds."""

    additive_columns = {
        "resumes": {
            "structured_data": "JSON",
        },
    }
    inspector = inspect(engine)

    with engine.begin() as connection:
        for table_name, columns in additive_columns.items():
            existing = {
                column["name"]
                for column in inspector.get_columns(table_name)
            }
            for column_name, column_type in columns.items():
                if column_name not in existing:
                    connection.execute(
                        text(
                            f"ALTER TABLE {table_name} "
                            f"ADD COLUMN {column_name} {column_type}"
                        )
                    )


def create_tables() -> None:
    """Create all registered database tables."""

    Base.metadata.create_all(bind=engine)
    upgrade_existing_schema()

    print("Database tables created successfully.")


if __name__ == "__main__":
    create_tables()