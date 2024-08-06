from typing import List

class ResumeOverallEvaluationOutput:
    overallScore: float
    overallScoreReason: str
    positives: List[str]
    negatives: List[str]

OVERALL_RATING_OUTPUT_STRUCTURE = {
    "overallScore": "double:",
    "overallScoreReason": "the reason for the overall score, summarizing only the negatives in case of scores less than 5, and positives for scores higher than 5 in one line",
    "positives": ["positive feedback"],
    "negatives": ["negative feedback"],
}
