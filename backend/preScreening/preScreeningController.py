from fastapi import FastAPI, HTTPException
from pydantic import BaseModel
import os
import boto3
from io import BytesIO
from preScreening.prompts.QuestionPrompt import get_question_prompt
from preScreening.QuestionResponse import get_question_response
from preScreening.textExtractor import extract_text_from_doc, extract_text_from_pdf
import preScreening.evaluation.prescreening_eval
from preScreening.metricGeneration.eval_metrics_service import get_ai_metrics
from schemas import EvaluatePrescreenRequest, AIMetricsRequest

app3 = FastAPI()

class PreScreeningRequest(BaseModel):
    bucketName: str
    filePath: str
    fileName: str
    jobDescription: str

@app3.post("/evaluate")
async def get_prescreen_evaluation(request: EvaluatePrescreenRequest):
    return await preScreening.evaluation.prescreening_eval.get_prescreen_evaluation(request=request)

@app3.post("/evaluationMetrics")
async def get_eval_metrics(request: AIMetricsRequest):
    return await get_ai_metrics(request)

@app3.post("/resumeQuestions")
async def pre_screen(request: PreScreeningRequest):
    aws_access_key_id = os.getenv("aws_access_key_id")
    aws_secret_access_key = os.getenv("aws_secret_access_key")
    aws_session_token = os.getenv("aws_session_token")
    aws_region = 'us-west-1'

    s3 = boto3.client(
        's3',
        region_name=aws_region,
        aws_access_key_id=aws_access_key_id,
        aws_secret_access_key=aws_secret_access_key,
        aws_session_token=aws_session_token
    )

    fileNameAbs = request.filePath + "/" + request.fileName
    try:
        response = s3.list_objects_v2(Bucket=request.bucketName, Prefix=fileNameAbs)
        if 'Contents' not in response:
            raise HTTPException(status_code=404, detail="No files found in specified directory")
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to list files in S3: {str(e)}")

    extract_text_functions = {
        '.pdf': extract_text_from_pdf,
        '.doc': extract_text_from_doc,
        '.docx': extract_text_from_doc
    }

    results = []
    for item in response['Contents']:
        file_extension = os.path.splitext(item['Key'])[1].lower()
        if file_extension in extract_text_functions:
            obj = s3.get_object(Bucket=request.bucketName, Key=item['Key'])
            with BytesIO(obj['Body'].read()) as file_stream:
                resume_text = extract_text_functions[file_extension](file_stream)
                if resume_text:
                    prompt = get_question_prompt(request.jobDescription)
                    response = get_question_response(prompt, resume_text)
                    print(response)
                    processed_response = process_response(response)
                    results.append(processed_response)
                else:
                    results.append({"error": "Failed to extract text", "fileName": item['Key']})
        else:
            results.append({"error": "Unsupported file type", "fileName": item['Key']})

    return {"result": results[0] if results else {}, "statusCode": 200}

def process_response(response):
    if "questions" in response and response["questions"]:
        evaluations = response["questions"]
    else:
        evaluations = [{"error": response.get("error", "Unknown error")}]

    processed_data = {
        "questions": [
            {
                "question": item["question"] if "question" in item else None,
                "tags": list(item["tags"]) if "tags" in item else [],
                "significanceFactor": item["significanceFactor"] if "significanceFactor" in item else 1.0
            }
            for item in evaluations
        ]
    }
    return processed_data
