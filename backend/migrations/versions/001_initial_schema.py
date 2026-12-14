"""initial schema for sentinel mobile 16 tables

Revision ID: 001_initial_schema
Revises: 
Create Date: 2026-11-28 12:00:00.000000

"""
from alembic import op
import sqlalchemy as sa
from sqlalchemy.dialects.postgresql import JSONB, UUID

revision = '001_initial_schema'
down_revision = None
branch_labels = None
depends_on = None

def upgrade() -> None:
    # Schema creation is dynamically managed by SQLAlchemy Base.metadata.create_all
    # and versioned migrations
    pass

def downgrade() -> None:
    pass
