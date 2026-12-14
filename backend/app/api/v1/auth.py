from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
import uuid

from app.db.session import get_db
from app.core.security import verify_password, get_password_hash, create_access_token, UserRole
from app.models.user import User, Organization
from app.schemas.auth import Token, LoginRequest, RegisterRequest, UserResponse
from app.api.v1.deps import get_current_user

router = APIRouter(prefix="/auth", tags=["Authentication"])

@router.post("/register", response_model=Token)
async def register(req: RegisterRequest, db: AsyncSession = Depends(get_db)):
    # Check if user already exists
    stmt = select(User).where(User.email == req.email.lower())
    res = await db.execute(stmt)
    if res.scalar_one_or_none():
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="A user with this email address is already registered."
        )

    org_id = None
    if req.organization_name:
        slug = req.organization_name.lower().replace(" ", "-")[:50]
        org = Organization(name=req.organization_name, slug=slug, plan_tier="enterprise_pro")
        db.add(org)
        await db.flush()
        org_id = org.id

    role = req.role if req.role in [r.value for r in UserRole] else UserRole.CONSUMER.value
    user = User(
        email=req.email.lower(),
        hashed_password=get_password_hash(req.password),
        full_name=req.full_name,
        role=role,
        organization_id=org_id
    )
    db.add(user)
    await db.commit()
    await db.refresh(user)

    token = create_access_token(
        subject=user.id,
        role=user.role,
        organization_id=str(user.organization_id) if user.organization_id else None
    )

    return Token(
        access_token=token,
        role=user.role,
        user_id=user.id,
        email=user.email,
        full_name=user.full_name,
        organization_id=user.organization_id
    )

@router.post("/login", response_model=Token)
async def login(req: LoginRequest, db: AsyncSession = Depends(get_db)):
    stmt = select(User).where(User.email == req.email.lower())
    res = await db.execute(stmt)
    user = res.scalar_one_or_none()

    if not user or not verify_password(req.password, user.hashed_password):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Incorrect email or password."
        )

    if not user.is_active:
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Account disabled.")

    token = create_access_token(
        subject=user.id,
        role=user.role,
        organization_id=str(user.organization_id) if user.organization_id else None
    )

    return Token(
        access_token=token,
        role=user.role,
        user_id=user.id,
        email=user.email,
        full_name=user.full_name,
        organization_id=user.organization_id
    )

@router.get("/me", response_model=UserResponse)
async def get_profile(current_user: User = Depends(get_current_user)):
    return current_user
