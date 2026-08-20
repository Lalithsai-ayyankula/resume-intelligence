import math
import re
from collections import Counter


STOP_WORDS = {
    "a", "an", "and", "for", "in", "of", "on", "or", "the", "to",
    "with", "is", "are", "be", "this", "that", "from", "as", "at",
}


def tokens(text: str) -> list[str]:
    return [
        token
        for token in re.findall(r"[a-z0-9+#.]+", text.lower())
        if token not in STOP_WORDS and len(token) > 1
    ]


def cosine_similarity(left: str, right: str) -> float:
    left_counts = Counter(tokens(left))
    right_counts = Counter(tokens(right))
    if not left_counts or not right_counts:
        return 0.0

    common = set(left_counts) & set(right_counts)
    numerator = sum(left_counts[key] * right_counts[key] for key in common)
    left_norm = math.sqrt(sum(value * value for value in left_counts.values()))
    right_norm = math.sqrt(sum(value * value for value in right_counts.values()))
    return numerator / (left_norm * right_norm)