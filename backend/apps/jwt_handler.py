from jose import jwt, JWTError

from datetime import datetime, timedelta

from fastapi import Depends, HTTPException

from fastapi.security import OAuth2PasswordBearer

from config import (
    SECRET_KEY,
    ALGORITHM,
    ACCESS_TOKEN_EXPIRE_MINUTES
)

# ================= TOKEN URL =================

oauth2_scheme = OAuth2PasswordBearer(
    tokenUrl="login"
)

# ================= CREATE ACCESS TOKEN =================

def create_access_token(data: dict):

    to_encode = data.copy()

    expire = datetime.utcnow() + timedelta(
        minutes=ACCESS_TOKEN_EXPIRE_MINUTES
    )

    to_encode.update({"exp": expire})

    encoded_jwt = jwt.encode(
        to_encode,
        SECRET_KEY,
        algorithm=ALGORITHM
    )

    return encoded_jwt


# ================= GET CURRENT USER =================

def get_current_user(token: str = Depends(oauth2_scheme)):

    try:
        payload = jwt.decode(
            token,
            SECRET_KEY,
            algorithms=[ALGORITHM]
        )

        user = type("User", (), {})()

        # 🔥 FIX HERE (IMPORTANT)
        user.id = payload.get("user_id") or payload.get("id") or payload.get("sub")
        user.role = payload.get("role")

        if user.id is None:
            raise HTTPException(status_code=401, detail="Invalid user in token")

        return user

    except JWTError:
        raise HTTPException(status_code=401, detail="Invalid token")