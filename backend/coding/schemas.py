from pydantic import BaseModel
from typing import List

# Prescreen LLM output structure
class Evaluation(BaseModel):
    score: float
    feedback: str 

# Coding LLM output structure
class CodingLLMOutput(BaseModel):
    problemSolving: Evaluation
    coding: Evaluation
    timeManagement: Evaluation
    debugging: Evaluation
    optimaization: Evaluation
    communication: Evaluation
    positives: List[str]
    negatives: List[str]
    summary: str 
    overallScore: float