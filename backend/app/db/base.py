import uuid
from datetime import datetime, timezone
from sqlalchemy.orm import DeclarativeBase, Mapped, mapped_column
from sqlalchemy import DateTime, TypeDecorator
from sqlalchemy.dialects.postgresql import JSONB, UUID as PG_UUID
import sqlalchemy.types as types
import json

class CompatibleJSON(TypeDecorator):
    """Platform-independent JSON/JSONB type for SQLite tests and Postgres production."""
    impl = types.JSON
    cache_ok = True

    def load_dialect_impl(self, dialect):
        if dialect.name == 'postgresql':
            return dialect.type_descriptor(JSONB())
        else:
            return dialect.type_descriptor(types.JSON())

class CompatibleUUID(TypeDecorator):
    """Platform-independent UUID type."""
    impl = types.CHAR(36)
    cache_ok = True

    def load_dialect_impl(self, dialect):
        if dialect.name == 'postgresql':
            return dialect.type_descriptor(PG_UUID(as_uuid=True))
        else:
            return dialect.type_descriptor(types.CHAR(36))

    def process_bind_param(self, value, dialect):
        if value is None:
            return value
        elif dialect.name == 'postgresql':
            return value if isinstance(value, uuid.UUID) else uuid.UUID(str(value))
        else:
            return str(value)

    def process_result_value(self, value, dialect):
        if value is None:
            return value
        if isinstance(value, uuid.UUID):
            return value
        return uuid.UUID(str(value))

class Base(DeclarativeBase):
    pass

def utc_now():
    return datetime.now(timezone.utc)
