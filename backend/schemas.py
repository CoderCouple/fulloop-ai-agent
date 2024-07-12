from langchain_core.pydantic_v1 import BaseModel as BaseModel_v1, Field
from pydantic import BaseModel
from typing import List, Optional, Any


# Resume details structure
class WorkExperience(BaseModel):
    company: str 
    location: str 
    dates: str 
    jobTitle: str 
    responsibilities: List[str]

class ResumeDetails(BaseModel):
    name: str 
    email: str 
    contact: str 
    university: str 
    highestDegree: str 
    course: List[str]
    yearsOfWorkExperience: float 
    workExperience: List[WorkExperience]
    topSkills: List[str]
    certifications: List[str]

# Prescreen evaluatioin request body (input)
class InterviewQuestion(BaseModel):
    question: str
    answer: str

class Interview(BaseModel):
    candidateId: str
    resumeDetails: Optional[Any] = None
    interview: List[InterviewQuestion]

class JobDetails(BaseModel):
    jobDescription: str
    topSkill: Optional[str] = None

class EvaluatePrescreenRequest(BaseModel):
    jobDetails: JobDetails
    interviews: List[Interview]

# Prescreen LLM output structure
class Evaluation(BaseModel):
    score: float
    feedback: str 

class PrescreenEvaluation(BaseModel):
    subjectMatterExpertise: Evaluation 
    primarySkillLevel: Evaluation 
    resumeAuthenticity: Evaluation 
    communication: Evaluation 
    conceptClarity: Evaluation


class PrescreenLLMOutput(BaseModel):
    evaluation: PrescreenEvaluation #= Field(description="Make 'evaluation' a key to an object containing the inner elements")
    positives: List[str]
    negatives: List[str]
    summary: str
    overallScore: float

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