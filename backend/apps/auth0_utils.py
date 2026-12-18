from fastapi import HTTPException
import requests
from jose import jwt

AUTH0_DOMAIN = "dev-skzio0fxqx0308pj.us.auth0.com"
ALGORITHMS = ["RS256"]

# ⚠️ This must match Auth0 API Identifier exactly
API_AUDIENCE = "https://freshmart-api"


def verify_auth0_token(token: str):
    try:
        # =========================
        # 1. GET JWKS KEYS
        # =========================
        jwks = requests.get(
            f"https://{AUTH0_DOMAIN}/.well-known/jwks.json"
        ).json()

        # =========================
        # 2. READ TOKEN HEADER
        # =========================
        unverified_header = jwt.get_unverified_header(token)
        kid = unverified_header.get("kid")

        if not kid:
            raise HTTPException(
                status_code=401,
                detail="Invalid token: missing kid"
            )

        # =========================
        # 3. FIND MATCHING KEY
        # =========================
        rsa_key = None

        for key in jwks.get("keys", []):
            if key.get("kid") == kid:
                rsa_key = {
                    "kty": key.get("kty"),
                    "kid": key.get("kid"),
                    "use": key.get("use"),
                    "n": key.get("n"),
                    "e": key.get("e")
                }
                break

        if not rsa_key:
            raise HTTPException(
                status_code=401,
                detail="Invalid token: key not found"
            )

        # =========================
        # 4. DECODE & VERIFY JWT
        # =========================
        payload = jwt.decode(
            token,
            rsa_key,
            algorithms=ALGORITHMS,
            audience=API_AUDIENCE,
            issuer=f"https://{AUTH0_DOMAIN}/",
            options={
                "verify_aud": True,
                "verify_iss": True
            }
        )

        return payload

    except HTTPException:
        raise

    except Exception as e:
        raise HTTPException(
            status_code=401,
            detail=f"Token verification failed: {str(e)}"
        )
        
   

def get_auth0_user_info(token):
    response = requests.get(
        f"https://{AUTH0_DOMAIN}/userinfo",
        headers={"Authorization": f"Bearer {token}"}
    )
    return response.json()