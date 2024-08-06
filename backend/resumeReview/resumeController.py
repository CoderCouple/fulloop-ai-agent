import concurrent.futures
from fastapi import FastAPI
from pydantic import BaseModel
import json
from resumeReview.prompts import OverallPrompt
from services import AIService as aiService
import resumeReview.prompts.PromptsManager as promptsManager
import utils.Util as util

app2 = FastAPI()

class ResumeProcessingRequest(BaseModel):
    bucketName: str
    filePath: str
    fileName: str
    jobDescription: str
    examples: list

@app2.post("/evaluateIndividual")
async def process_resumes(request: ResumeProcessingRequest):
    print("Resume evaluation request received. request = ", request)
    resumesAsText = util.getFilesInS3AsText(request.bucketName, request.filePath, request.fileName)
    results = []
    examples = request.examples

    for resumeText in resumesAsText:
        processedResumeData = processResumeData(resumeText, request.jobDescription, request.fileName, examples)
        processResumeDataWithOverallEvaluation = appendOverallEvaluation(processedResumeData, request.jobDescription)
        results.append(processResumeDataWithOverallEvaluation)

    return {"result": {"evaluations": results}, "statusCode": 200}

def processResumeData(resumeText, jobDescription, fileName, examples):
    """Processes the resume using the OpenAI API with specified prompts."""
    prompts = promptsManager.generatePrompts(examples)
    evaluations = {}
    aiResponse = aiService.getAIResponse(promptName = promptsManager.PromptName.RESUME_PARSING.value, 
                                         LLMOutput = promptsManager.getLLMOutputSchema(promptsManager.PromptName.RESUME_PARSING.value), 
                                         systemPrompt = prompts[promptsManager.PromptName.RESUME_PARSING.value], 
                                         systemInput = None, userInputs = [resumeText])

    resumeDetails = aiResponse['promptResponse']
    
    print("resumeDetails = ", resumeDetails)

    metricPrompts = promptsManager.getMetricPrompts(prompts)

    # Use ThreadPoolExecutor to process prompts concurrently
    with concurrent.futures.ThreadPoolExecutor() as executor:
        future_to_prompt = {
            executor.submit(aiService.getAIResponse, promptName, promptsManager.getLLMOutputSchema(promptName), systemPrompt, None, 
            promptsManager.getUserInputsForMetricPrompts(promptName, resumeDetails, jobDescription)): promptName 
            for promptName, systemPrompt in metricPrompts.items()
        }

        for future in concurrent.futures.as_completed(future_to_prompt):
            result = future.result()
            print("Resume metric evaluation response = ", result)
            if "promptResponse" in result and result["promptResponse"]:
                for item in result["promptResponse"]:
                    evaluations[item] = result["promptResponse"][item]
            else:
                evaluations= {"error": result.get("error", "Unknown error"), "fileName": fileName}

    processed_data = processResumeEvaluationResponse(fileName, resumeDetails, evaluations)
    print("Processed data")
    print(processed_data)

    return processed_data

def processResumeEvaluationResponse(fileName, resumeDetails, evaluations):
    return {
        "fileName": fileName,
        "resumeDetails": {
            "name": resumeDetails["name"] if "name" in resumeDetails else None,
            "email": resumeDetails["email"] if "email" in resumeDetails else None,
            "contact": resumeDetails["contact"] if "contact" in resumeDetails else None,
            "university": resumeDetails["university"] if "university" in resumeDetails else None,
            "highestDegree": resumeDetails["highestDegree"] if "highestDegree" in resumeDetails else None,
            "course": resumeDetails["course"] if "course" in resumeDetails else None,
            "yearsOfWorkExperience": float(resumeDetails["yearsOfWorkExperience"]) if "yearsOfWorkExperience" in resumeDetails else None,
            "yearsOfRelevantWorkExperience": float(resumeDetails["yearsOfRelevantWorkExperience"]) if "yearsOfRelevantWorkExperience" in resumeDetails else None,
            "workExperience": resumeDetails["workExperience"] if "workExperience" in resumeDetails else None,
            "topSkills": resumeDetails["topSkills"] if "topSkills" in resumeDetails else None,
            "certifications": resumeDetails["certifications"] if "certifications" in resumeDetails else None
        },
        "resumeScores": {
            "relevanceToJD": evaluations["relevanceToJDScore"] if "relevanceToJDScore" in evaluations else None,
            "workExperience": evaluations["workExperienceScore"] if "workExperienceScore" in evaluations else None,
            "education": evaluations["educationScore"] if "educationScore" in evaluations else None,
            "certifications": evaluations["certificationsScore"] if "certificationsScore" in evaluations else None,
            "overall": None
        },
        "resumeFeedbacks": {
            "positives": [],
            "negatives": [],
            "overall": None,
            "relevanceToJD": evaluations["relevanceToJDSummary"] if "relevanceToJDSummary" in evaluations else None,
            "workExperience": evaluations["workExperienceSummary"] if "workExperienceSummary" in evaluations else None,
            "education": evaluations["educationSummary"] if "educationSummary" in evaluations else None,
            "certifications": evaluations["certificationsSummary"] if "certificationsSummary" in evaluations else None
        }
    }

def appendOverallEvaluation(resumeEvaluationsWithDetails, jobDescription):
    """This function takes the resume details and the evaluations on all metrics and returns the overall evaluation."""

    resumeEvaluations = {
        "resumeScores": resumeEvaluationsWithDetails['resumeScores'],
        "resumeFeedbacks": resumeEvaluationsWithDetails['resumeFeedbacks']
    }

    aiResponse = aiService.getAIResponse(promptName = "resume_overall", LLMOutput = promptsManager.getLLMOutputSchema(promptsManager.PromptName.OVERALL_EVALUATION.value), 
        systemPrompt = OverallPrompt.getOverallRatingPrompt(jobDescription), systemInput = None, 
        userInputs = [json.dumps(resumeEvaluations).replace('{', '{{').replace('}', '}}')])
    
    overallEvaluation = aiResponse['promptResponse']

    print("overallEvaluation = ", overallEvaluation)

    resumeEvaluationsWithDetails["resumeScores"]["overall"] = overallEvaluation["overallScore"] if "overallScore" in overallEvaluation else None
    resumeEvaluationsWithDetails["resumeFeedbacks"]["overall"] = overallEvaluation["overallScoreReason"] if "overallScoreReason" in overallEvaluation else None
    resumeEvaluationsWithDetails["resumeFeedbacks"]["positives"] = overallEvaluation["positives"] if "positives" in overallEvaluation else None
    resumeEvaluationsWithDetails["resumeFeedbacks"]["negatives"] = overallEvaluation["negatives"] if "negatives" in overallEvaluation else None

    return resumeEvaluationsWithDetails