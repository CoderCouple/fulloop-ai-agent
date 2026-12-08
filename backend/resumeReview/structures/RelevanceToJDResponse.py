class RelevanceToJDFeedbackOutput:
    relevanceToJDScore: float
    relevanceToJDSummary: str

RELEVANCE_TO_JD_OUTPUT_STRUCTURE = {
        "relevanceToJDScore": "double",
        "relevanceToJDSummary": "one line summary for the relevance of the candidate to the JD."
    }
    