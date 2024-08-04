from typing import List

class ResumeOverallEvaluationOutput:
    overallScore: float
    overallEvaluation: str
    positives: List[str]
    negatives: List[str]

OVERALL_RATING_OUTPUT_STRUCTURE = {
    "overallScore": "double",
    "overallEvaluation": "string",
    "positives": ["positive feedback"],
    "negatives": ["negative feedback"],
}
