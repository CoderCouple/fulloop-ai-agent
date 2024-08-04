from resumeReview.structures.ResumeParsingResponse import ResumeDetailsOutput
from resumeReview.structures.RelevanceToJDResponse import RelevanceToJDFeedbackOutput
from resumeReview.structures.EducationResponse import EducationFeedbackOutput
from resumeReview.structures.WorkExperienceResponse import WorkExperienceFeedbackOutput
from resumeReview.structures.CertificationResponse import CertificationsFeedbackOutput
from resumeReview.structures.OverallResponse import ResumeOverallEvaluationOutput
import resumeReview.prompts.ResumeParsingPrompt as ResumeParsingPrompt
import resumeReview.prompts.EducationRatingPrompt as EducationRatingPrompt
import resumeReview.prompts.OverallPrompt as OverallPrompt
import resumeReview.prompts.CertificationPrompt as CertificationPrompt
import resumeReview.prompts.WorkExperiencePrompt as WorkExperiencePrompt
import resumeReview.prompts.RelevanceToJDPrompt as RelevanceToJDPrompt
import json
from enum import Enum

class PromptName(Enum):
    RESUME_PARSING = "resume_parsing"
    RELEVANCE_TO_JD_EVALUATION = "relevance_to_jd_evaluation"
    EDUCATION_EVALUATION = "education_evaluation"
    WORK_EXPERIENCE_EVALUTION = "work_experience_evaluation"
    CERTIFICATIONS_EVALUATION = "certifications_evaluation"
    OVERALL_EVALUATION = "overall_evaluation"

    def getMetricPromptNames():
        return [PromptName.RELEVANCE_TO_JD_EVALUATION.value, PromptName.EDUCATION_EVALUATION.value, PromptName.WORK_EXPERIENCE_EVALUTION.value,
                 PromptName.CERTIFICATIONS_EVALUATION.value]


def generatePrompts(examples):
    processed_examples = [createExample(ex) for ex in examples]
    return {
        PromptName.RESUME_PARSING.value: json.dumps(ResumeParsingPrompt.RESUME_PARSING_PROMPT),
        PromptName.RELEVANCE_TO_JD_EVALUATION.value: RelevanceToJDPrompt.getRelavanceToJDPrompt(processed_examples),
        PromptName.EDUCATION_EVALUATION.value: EducationRatingPrompt.getEducationRatingPrompt(processed_examples),
        PromptName.WORK_EXPERIENCE_EVALUTION.value: WorkExperiencePrompt.getWorkExperiencePrompt(processed_examples),
        PromptName.CERTIFICATIONS_EVALUATION.value: CertificationPrompt.getCertificationPrompt(processed_examples)
    }

def createExample(processed_data):
    example_dict = {
        "resumeDetails": json.dumps(processed_data["resumeDetails"]),

        "relevanceToJDScore": str(processed_data["resumeScores"]["relevanceToJD"]),
        "workExperienceScore": str(processed_data["resumeScores"]["workExperience"]),
        "educationScore": str(processed_data["resumeScores"]["education"]),
        "certificationsScore": str(processed_data["resumeScores"]["certifications"]),

        "relevanceToJDFeedback":processed_data["resumeFeedbacks"]["relevanceToJD"],
        "workExperienceFeedback":processed_data["resumeFeedbacks"]["workExperience"],
        "educationFeedback":processed_data["resumeFeedbacks"]["workExperience"],
        "certificationsFeedback":processed_data["resumeFeedbacks"]["certifications"]
    }
    
    return example_dict

def getMetricPrompts(prompts):
    return {promptName: prompt for promptName, prompt in prompts.items() 
    if promptName in PromptName.getMetricPromptNames()}

def getUserInputsForMetricPrompts(promptName, resumeDetails, jobDescription):

    if (promptName == PromptName.RELEVANCE_TO_JD_EVALUATION.value):
        relevanceToJD = {
            "workExperience": resumeDetails['workExperience'],
            "yearsOfWorkExperience": resumeDetails['yearsOfWorkExperience'],
            "yearsOfRelevantWorkExperience": resumeDetails['yearsOfRelevantWorkExperience']
        }
        return [json.dumps(relevanceToJD).replace('{', '{{').replace('}', '}}'), jobDescription]

    if (promptName == PromptName.EDUCATION_EVALUATION.value):
        education = {
            "university": resumeDetails['university'],
            "highestDegree": resumeDetails['highestDegree'],
            "course": resumeDetails['course']
        }
        return [json.dumps(education).replace('{', '{{').replace('}', '}}')]
    
    if (promptName == PromptName.WORK_EXPERIENCE_EVALUTION.value):
        workExperience = {
            "workExperience": resumeDetails['workExperience'],
            "yearsOfWorkExperience": resumeDetails['yearsOfWorkExperience'],
            "yearsOfRelevantWorkExperience": resumeDetails['yearsOfRelevantWorkExperience']
        }
        return [json.dumps(workExperience).replace('{', '{{').replace('}', '}}'), jobDescription]
    
    if (promptName == PromptName.CERTIFICATIONS_EVALUATION.value):
        return [json.dumps(resumeDetails['certifications']).replace('{', '{{').replace('}', '}}')]

def getLLMOutputSchema(promptName):

    if (promptName == PromptName.RESUME_PARSING.value):
        return ResumeDetailsOutput

    if (promptName == PromptName.RELEVANCE_TO_JD_EVALUATION.value):
        return RelevanceToJDFeedbackOutput

    if (promptName == PromptName.EDUCATION_EVALUATION.value):
        return EducationFeedbackOutput
    
    if (promptName == PromptName.WORK_EXPERIENCE_EVALUTION.value):
        return WorkExperienceFeedbackOutput
    
    if (promptName == PromptName.CERTIFICATIONS_EVALUATION.value):
        return CertificationsFeedbackOutput
    
    if (promptName == PromptName.OVERALL_EVALUATION.value):
        return ResumeOverallEvaluationOutput
    