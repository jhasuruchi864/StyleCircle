from fastapi import FastAPI, Request, status
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from sqlalchemy.exc import SQLAlchemyError

from app.core.config import get_settings
from app.core.database import verify_database_connection
from app.modules.auth.router import router as auth_router
from app.modules.communities.router import router as communities_router
from app.modules.engagement.router import router as engagement_router
from app.modules.outfits.router import ai_router, outfits_router
from app.modules.social.router import router as social_router
from app.modules.users.router import router as users_router
from app.modules.wardrobe.router import media_router, router as wardrobe_router

REQUIRED_CORS_ORIGINS = (
    "http://localhost:8081",
    "http://127.0.0.1:8081",
)


def create_app() -> FastAPI:
    settings = get_settings()

    application = FastAPI(
        title=settings.app_name,
        version="0.1.0",
        docs_url="/docs",
        redoc_url="/redoc",
    )

    allowed_origins = list(
        dict.fromkeys([*REQUIRED_CORS_ORIGINS, *settings.cors_origin_list])
    )

    application.add_middleware(
        CORSMiddleware,
        allow_origins=allowed_origins,
        allow_credentials=True,
        allow_methods=["*"],
        allow_headers=["*"],
    )

    @application.exception_handler(SQLAlchemyError)
    def handle_database_error(
        _request: Request,
        _exc: SQLAlchemyError,
    ) -> JSONResponse:
        # Returning JSONResponse from FastAPI's exception handler keeps the
        # response inside CORSMiddleware so browsers receive CORS headers and
        # safe error details without exposing DB credentials.
        return JSONResponse(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            content={
                "detail": "Database connection error. Verify DATABASE_URL and ensure PostgreSQL is running."
            },
        )

    @application.get("/health", tags=["health"])
    def health_check() -> dict[str, str]:
        return {"status": "ok"}

    @application.get("/db-health", tags=["health"])
    def database_health_check() -> JSONResponse:
        is_connected, message = verify_database_connection()
        if not is_connected:
            return JSONResponse(
                status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
                content={
                    "status": "error",
                    "database": "disconnected",
                    "detail": message,
                },
            )

        return JSONResponse(
            status_code=status.HTTP_200_OK,
            content={
                "status": "ok",
                "database": "connected",
                "detail": message,
            },
        )

    application.include_router(auth_router, prefix=settings.api_v1_prefix)
    application.include_router(users_router, prefix=settings.api_v1_prefix)
    application.include_router(wardrobe_router, prefix=settings.api_v1_prefix)
    application.include_router(media_router, prefix=settings.api_v1_prefix)
    application.include_router(ai_router, prefix=settings.api_v1_prefix)
    application.include_router(outfits_router, prefix=settings.api_v1_prefix)
    application.include_router(social_router, prefix=settings.api_v1_prefix)
    application.include_router(communities_router, prefix=settings.api_v1_prefix)
    application.include_router(engagement_router, prefix=settings.api_v1_prefix)

    return application


app = create_app()
