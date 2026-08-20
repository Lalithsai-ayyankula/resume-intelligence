from dataclasses import dataclass


@dataclass(frozen=True)
class ScoreWeights:
    skills: float = 0.40
    experience: float = 0.20
    projects: float = 0.20
    education: float = 0.10
    keywords: float = 0.10

    def __post_init__(self) -> None:
        total = self.skills + self.experience + self.projects
        total += self.education + self.keywords
        if abs(total - 1.0) > 0.001:
            raise ValueError("Scoring weights must sum to 1.0")