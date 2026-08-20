from typing import Protocol

from app.matching.similarity import cosine_similarity


class EmbeddingProvider(Protocol):
    """Minimal interface for optional semantic matching providers."""

    def similarity(self, left: str, right: str) -> float:
        ...


class LocalSimilarityProvider:
    """Dependency-free semantic fallback based on token cosine similarity."""

    def similarity(self, left: str, right: str) -> float:
        return cosine_similarity(left, right)