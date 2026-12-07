import hashlib
import time

from fastapi import HTTPException, status

from app.core.config import get_settings


def generate_cloudinary_signature(folder: str = "stylecircle/wardrobe") -> dict[str, str | int]:
    """
    Generate a signed Cloudinary upload payload so mobile/web clients can
    upload original clothing photos directly to Cloudinary without exposing API_SECRET.
    """
    settings = get_settings()
    if (
        not settings.cloudinary_cloud_name
        or not settings.cloudinary_api_key
        or not settings.cloudinary_api_secret
    ):
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail=(
                "Cloudinary is not configured. Set CLOUDINARY_CLOUD_NAME, "
                "CLOUDINARY_API_KEY, and CLOUDINARY_API_SECRET in backend/.env."
            ),
        )

    timestamp = int(time.time())
    params_to_sign = f"folder={folder}&timestamp={timestamp}{settings.cloudinary_api_secret}"
    signature = hashlib.sha1(params_to_sign.encode("utf-8")).hexdigest()

    return {
        "cloud_name": settings.cloudinary_cloud_name,
        "api_key": settings.cloudinary_api_key,
        "timestamp": timestamp,
        "signature": signature,
        "folder": folder,
    }
