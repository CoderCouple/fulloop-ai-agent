from pydantic import BaseModel
from typing import List


# Prescreen LLM output structure
class Evaluation(BaseModel):
    score: float
    feedback: str 

# Pre-screen configurable metrics LLM structures
class MetricsLLMOut(BaseModel):
    metrics: List[str]

# AI generated metrics API
class AIMetricsRequest(BaseModel):
    jobDescription : str