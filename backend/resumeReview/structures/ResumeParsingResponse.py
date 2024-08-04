from dataclasses import dataclass, field
from typing import List, Dict

class WorkExperience:
    company: str
    dates: str
    jobTitle: str
    responsibilities: List[str] = field(default_factory=list)

class ResumeDetailsOutput:
    name: str
    email: str
    contact: str
    university: str
    highestDegree: str
    course: List[str] = field(default_factory=list)
    workExperience: List[WorkExperience] = field(default_factory=list)
    yearsOfWorkExperience: float
    yearsOfRelevantWorkExperience: float
    topSkills: List[str] = field(default_factory=list)
    certifications: List[str] = field(default_factory=list)

RESUME_PARSING_OUTPUT_STRUCTURE = {
        "name": "full name of the candidate",
        "email": "candidate's email address",
        "contact": "candidate's contact number",
        "university": "name of the universities attended by the candidate in a comma separated list",
        "highestDegree": "highest degree obtained by the candidate",
        "course": [
            "courses undertaken by the candidate"
        ],
        "workExperience": [
            {
                "company": "company names",
                "dates": "start and end dates",
                "jobTitle": "job titles",
                "responsibilities": [
                    "key responsibilities"
                ]
            }
        ],
        "yearsOfWorkExperience": "total years and months of experience in a double",
        "yearsOfRelevantWorkExperience": "total years and months of experience which is relevant to the job description in a double",
        "topSkills": [
            "top skills mentioned in the resume"
        ],
        "certifications": [
            "certifications the candidate has"
        ]
    }
