from uuid import UUID

from app.schemas.job import MatchResultResponse, Recommendation


def generate_recommendations(match: MatchResultResponse) -> list[Recommendation]:
    recommendations: list[Recommendation] = []
    for skill in match.missing_skills:
        recommendations.append(
            Recommendation(
                priority="high" if skill in match.missing_skills[:3] else "medium",
                recommendation=f"Add evidence of {skill} experience.",
                reason=f"{skill} is listed in the job requirements but is absent from the resume.",
                evidence=[f"Missing skill: {skill}", "Derived from deterministic skill comparison"],
            )
        )
    if match.experience_score < 40:
        recommendations.append(
            Recommendation(
                priority="medium",
                recommendation="Add quantified, job-relevant experience bullets.",
                reason="The experience text has limited similarity to the job requirements.",
                evidence=[f"Experience score: {match.experience_score:.2f}"],
            )
        )
    if match.project_score < 40:
        recommendations.append(
            Recommendation(
                priority="medium",
                recommendation="Highlight projects that use the job's target technologies.",
                reason="Project evidence has limited overlap with the job keywords.",
                evidence=[f"Project score: {match.project_score:.2f}"],
            )
        )
    return recommendations