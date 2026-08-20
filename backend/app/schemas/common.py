from typing import Any

from pydantic import BaseModel, Field


class APIResponse(BaseModel):
    """Standard successful API response."""

    success: bool = True
    data: Any = None
    message: str = "Request completed successfully."


class ErrorDetail(BaseModel):
    """Standard API error detail."""

    code: str
    message: str


class ErrorResponse(BaseModel):
    """Standard API error response."""

    success: bool = False
    error: ErrorDetail


class HealthResponse(BaseModel):
    """Health endpoint response."""

    status: str = Field(..., examples=["healthy"])
    application: str
    version: str
    environment: str