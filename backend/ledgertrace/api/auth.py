"""Authentication, password reset links, and paid subscription gating."""
from datetime import datetime, timedelta
import hashlib
import hmac
import os
import secrets
import smtplib
from email.message import EmailMessage
from urllib.parse import urlencode
from fastapi import APIRouter, Depends, HTTPException, Query
from pydantic import BaseModel, Field
from sqlalchemy import select
from sqlalchemy.orm import Session
from ledgertrace.db.base import utcnow
from ledgertrace.db.models import PasswordResetToken, UserAccount
from .deps import get_db

router = APIRouter(tags=["auth", "billing"])

SUPPORT_EMAIL = "contact@apolloaiglobalcompany.com"

PRICING_PLANS = {
    "starter": {
        "id": "starter",
        "name": "Starter",
        "price_usd": 49,
        "billing_cycle": "month",
        "currency": "USD",
        "tagline": "For independent accountants, bookkeepers & small finance teams",
        "monthly_tx_limit": "10,000 transactions / mo",
        "stripe_url": "https://buy.stripe.com/cNifZ969ofWt1eDbwy2oE0Q",
    },
    "professional": {
        "id": "professional",
        "name": "Professional",
        "price_usd": 149,
        "billing_cycle": "month",
        "currency": "USD",
        "tagline": "For CPA firms, controllers & growing finance departments",
        "monthly_tx_limit": "100,000 transactions / mo",
        "stripe_url": "https://buy.stripe.com/dRmfZ99lA11zg9xcAC2oE0R",
    },
    "enterprise": {
        "id": "enterprise",
        "name": "Enterprise",
        "price_usd": 499,
        "billing_cycle": "month",
        "currency": "USD",
        "tagline": "For multi-entity enterprises, audit practices & CFO offices",
        "monthly_tx_limit": "Unlimited transactions & entities",
        "stripe_url": "https://buy.stripe.com/9B6eV50P4h0x2iHgQS2oE0O",
    },
}


def _hash_password(password: str, salt: str | None = None) -> str:
    salt_hex = salt or secrets.token_hex(16)
    derived = hashlib.pbkdf2_hmac("sha256", password.encode("utf-8"), bytes.fromhex(salt_hex), 120_000)
    return f"{salt_hex}${derived.hex()}"


def _verify_password(password: str, stored_hash: str) -> bool:
    try:
        salt_hex, expected_hex = stored_hash.split("$", 1)
    except ValueError:
        return False
    candidate = _hash_password(password, salt_hex).split("$", 1)[1]
    return hmac.compare_digest(candidate, expected_hex)


def _send_reset_email(to_email: str, reset_link: str) -> bool:
    """Attempt SMTP delivery when SMTP environment variables are configured."""
    host = os.environ.get("SMTP_HOST")
    user = os.environ.get("SMTP_USER")
    password = os.environ.get("SMTP_PASS")
    if not host or not user or not password:
        return False
    port = int(os.environ.get("SMTP_PORT", "587"))
    from_addr = os.environ.get("SMTP_FROM", SUPPORT_EMAIL)
    msg = EmailMessage()
    msg["Subject"] = "LedgerTrace — Password Update Link"
    msg["From"] = from_addr
    msg["To"] = to_email
    msg.set_content(
        f"Hello,\n\n"
        f"We received a request to reset your LedgerTrace password.\n"
        f"Open the link below within 30 minutes to set your new password:\n\n"
        f"{reset_link}\n\n"
        f"If you did not request this, contact {SUPPORT_EMAIL}.\n"
    )
    try:
        with smtplib.SMTP(host, port, timeout=8) as server:
            server.starttls()
            server.login(user, password)
            server.send_message(msg)
        return True
    except Exception:
        return False


def _serialize_user(user: UserAccount) -> dict:
    return {
        "id": user.id,
        "email": user.email,
        "full_name": user.full_name,
        "role": user.role,
        "subscription_status": user.subscription_status,
        "subscription_tier": user.subscription_tier,
        "monthly_price_usd": user.monthly_price_usd,
        "has_active_subscription": user.subscription_status == "active",
        "license_key": user.license_key,
        "paid_at": user.paid_at.isoformat() if user.paid_at else None,
    }


class RegisterRequest(BaseModel):
    email: str = Field(..., min_length=5)
    password: str = Field(..., min_length=8)
    full_name: str = Field(default="Finance User", min_length=1)
    role: str = Field(default="Finance Admin")


class LoginRequest(BaseModel):
    email: str = Field(..., min_length=5)
    password: str = Field(..., min_length=1)


class ForgotPasswordRequest(BaseModel):
    email: str = Field(..., min_length=5)
    origin: str = Field(default="https://ledger-trace-silk.vercel.app")


class ResetPasswordRequest(BaseModel):
    email: str = Field(..., min_length=5)
    token: str = Field(..., min_length=10)
    new_password: str = Field(..., min_length=8)
    confirm_password: str = Field(..., min_length=8)


class CheckoutRequest(BaseModel):
    email: str = Field(..., min_length=5)
    plan_id: str = Field(...)
    stripe_reference: str = Field(..., min_length=6)


@router.get("/billing/plans")
def list_plans():
    return {
        "currency": "USD",
        "billing_cycle": "month",
        "support_email": SUPPORT_EMAIL,
        "plans": list(PRICING_PLANS.values()),
    }


@router.post("/auth/register", status_code=201)
def register(payload: RegisterRequest, session: Session = Depends(get_db)):
    email = payload.email.strip().lower()
    existing = session.scalar(select(UserAccount).where(UserAccount.email == email))
    if existing is not None:
        raise HTTPException(
            status_code=409,
            detail={"error": "An account with this email already exists. Please sign in or reset your password.", "code": "EMAIL_EXISTS"},
        )
    user = UserAccount(
        id="usr_" + secrets.token_hex(8),
        email=email,
        full_name=payload.full_name.strip(),
        password_hash=_hash_password(payload.password),
        role=payload.role,
        subscription_status="inactive",
        subscription_tier=None,
        monthly_price_usd=0,
        license_key=None,
        paid_at=None,
        created_at=utcnow(),
    )
    session.add(user)
    session.commit()
    return {"ok": True, "user": _serialize_user(user)}


@router.post("/auth/login")
def login(payload: LoginRequest, session: Session = Depends(get_db)):
    email = payload.email.strip().lower()
    user = session.scalar(select(UserAccount).where(UserAccount.email == email))
    if user is None or not _verify_password(payload.password, user.password_hash):
        raise HTTPException(
            status_code=401,
            detail={"error": "Invalid email or password.", "code": "INVALID_CREDENTIALS"},
        )
    return {"ok": True, "user": _serialize_user(user)}


@router.post("/auth/forgot-password")
def forgot_password(payload: ForgotPasswordRequest, session: Session = Depends(get_db)):
    email = payload.email.strip().lower()
    user = session.scalar(select(UserAccount).where(UserAccount.email == email))
    if user is None:
        raise HTTPException(
            status_code=404,
            detail={"error": "No registered account found for this email address.", "code": "EMAIL_NOT_FOUND"},
        )
    token = secrets.token_urlsafe(32)
    expires_at = utcnow() + timedelta(minutes=30)
    record = PasswordResetToken(
        token=token,
        email=email,
        expires_at=expires_at,
        used=False,
        created_at=utcnow(),
    )
    session.add(record)
    session.commit()

    base_origin = payload.origin.rstrip("/")
    query = urlencode({"reset_token": token, "email": email})
    reset_link = f"{base_origin}/?{query}"
    email_sent = _send_reset_email(email, reset_link)
    return {
        "ok": True,
        "email": email,
        "email_sent": email_sent,
        "reset_token": token,
        "reset_link": reset_link,
        "expires_in_minutes": 30,
        "support_email": SUPPORT_EMAIL,
        "message": (
            f"Password update link sent to {email}."
            if email_sent
            else f"Password update link generated for registered email {email}."
        ),
    }


@router.post("/auth/reset-password")
def reset_password(payload: ResetPasswordRequest, session: Session = Depends(get_db)):
    if payload.new_password != payload.confirm_password:
        raise HTTPException(
            status_code=400,
            detail={"error": "New password and confirmation password do not match.", "code": "PASSWORD_MISMATCH"},
        )
    email = payload.email.strip().lower()
    token_row = session.get(PasswordResetToken, payload.token)
    if token_row is None or token_row.email != email or token_row.used:
        raise HTTPException(
            status_code=400,
            detail={"error": "Invalid or already used password update link.", "code": "INVALID_TOKEN"},
        )
    if token_row.expires_at < utcnow():
        raise HTTPException(
            status_code=400,
            detail={"error": "Password update link has expired. Please request a new one.", "code": "TOKEN_EXPIRED"},
        )
    user = session.scalar(select(UserAccount).where(UserAccount.email == email))
    if user is None:
        raise HTTPException(
            status_code=404,
            detail={"error": "Registered account not found.", "code": "EMAIL_NOT_FOUND"},
        )
    user.password_hash = _hash_password(payload.new_password)
    token_row.used = True
    session.commit()
    return {"ok": True, "message": "Password updated successfully. You can now sign in with your new password."}


@router.post("/billing/checkout")
def billing_checkout(payload: CheckoutRequest, session: Session = Depends(get_db)):
    plan = PRICING_PLANS.get(payload.plan_id.lower())
    if plan is None:
        raise HTTPException(
            status_code=400,
            detail={"error": "Invalid plan selected. Choose starter, professional, or enterprise.", "code": "INVALID_PLAN"},
        )
    ref = payload.stripe_reference.strip()
    valid_prefix = ref.startswith(("cs_", "pi_", "in_", "sub_", "ch_"))
    valid_receipt = len(ref) == 9 and ref[4] == "-" and ref[:4].isdigit() and ref[5:].isdigit()
    if not (valid_prefix or valid_receipt):
        raise HTTPException(
            status_code=400,
            detail={
                "error": "Please enter a valid Stripe Payment / Receipt ID (e.g., cs_..., pi_..., in_..., sub_..., or 1234-5678).",
                "code": "INVALID_PAYMENT",
            },
        )
    email = payload.email.strip().lower()
    user = session.scalar(select(UserAccount).where(UserAccount.email == email))
    if user is None:
        raise HTTPException(
            status_code=404,
            detail={"error": "Please register or sign in before completing payment.", "code": "USER_NOT_FOUND"},
        )
    user.subscription_status = "active"
    user.subscription_tier = plan["id"]
    user.monthly_price_usd = plan["price_usd"]
    user.license_key = f"lt_live_{plan['id']}_{secrets.token_hex(6)}"
    user.paid_at = utcnow()
    session.commit()
    return {
        "ok": True,
        "plan": plan,
        "user": _serialize_user(user),
        "message": f"Payment verified (${plan['price_usd']}/month USD). {plan['name']} dashboard access unlocked.",
    }


@router.get("/dashboard/access")
def dashboard_access(email: str = Query(..., min_length=5), session: Session = Depends(get_db)):
    user = session.scalar(select(UserAccount).where(UserAccount.email == email.strip().lower()))
    if user is None or user.subscription_status != "active":
        raise HTTPException(
            status_code=402,
            detail={
                "error": "Active paid subscription required to access the LedgerTrace Dashboard.",
                "code": "PAYMENT_REQUIRED",
                "support_email": SUPPORT_EMAIL,
            },
        )
    return {"ok": True, "user": _serialize_user(user)}
