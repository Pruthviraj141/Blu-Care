import os

from app.core.config import settings


def init_tracing():
    """Configure LangSmith tracing once at process startup."""
    enabled = bool(settings.langchain_tracing_v2 and settings.langchain_api_key)
    os.environ["LANGSMITH_TRACING"] = str(enabled).lower()
    if enabled:
        os.environ["LANGSMITH_API_KEY"] = settings.langchain_api_key
        os.environ["LANGSMITH_PROJECT"] = settings.langchain_project
        os.environ["LANGSMITH_ENDPOINT"] = settings.langchain_endpoint
