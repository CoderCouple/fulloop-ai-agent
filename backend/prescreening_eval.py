from fastapi import FastAPI, HTTPException
import json
from langchain_openai import ChatOpenAI
from langchain_core.prompts import ChatPromptTemplate
from langchain_core.runnables import RunnableSequence
from langchain.chains import create_structured_output_runnable
from dotenv import load_dotenv
import os
from evaluation_constants import EvaluatePrescreenRequest, prescreen_eval_input_format, prescreen_system_prompt, prescreen_eval_output_format, PrescreenLLMOutput, prescreen_example2
#import asyncio 

app3 = FastAPI()

async def EvaluatePrescreen(chain:RunnableSequence, userData:dict):
    outer_keys = ["summary","positives","negatives","overallScore"]
    response = {}
    # load input data to suitable format
    user_input = json.dumps(userData)
    llm_response = chain.invoke(input={"prescreen_prompt":prescreen_system_prompt, "input_format":prescreen_eval_input_format, "output_format":prescreen_eval_output_format , "user_instruction":user_input})
    
    return llm_response

async def EvaluatePrescreeningBulk(ansList:EvaluatePrescreenRequest):
    response = {}
    result = {"evaluations":[]}
    # get data and process initially
    data = ansList.interviews    #gives list of candidate info (ID+Qs)
    # setup llm
    load_dotenv()
    llm = ChatOpenAI(
            model="gpt-4o",
            temperature=0,
            max_tokens=None,
            timeout=None,
            max_retries=2,
            api_key=os.getenv('OPENAI_API_KEY')
        ).with_structured_output(PrescreenLLMOutput, method="json_mode")
    
    

    # setup template object
    template = ChatPromptTemplate.from_messages([
            ("system", "{prescreen_prompt}"),
            ("system","{input_format}"),
            ("system", "{output_format}"),
        ("user", "{user_instruction}")
        ])
    
    chain = template | llm

    # run through each example and call EvaluatePrescreen
    for user in data:
        userData = {}
        # need to get resume
        Id = user.candidateId
        userData["primarySkill"] = ansList.jobDetails.topSkill
        userData["interview"] = []
        for i in user.interview:
            qa = {}
            qa["question"] = i.question
            qa["answer"] = i.answer
            userData["interview"].append(qa)
        userData["jobDescription"] = ansList.jobDetails.jobDescription
        evaluation = await EvaluatePrescreen(chain, userData)
        evaluation["candidateId"] = Id
        result["evaluations"].append(evaluation)
    
    response["result"] = result
    return response

@app3.post("/evaluate")
async def get_coding_evaluation(request:EvaluatePrescreenRequest):
    try:
        result = await EvaluatePrescreeningBulk(request)
        result["statusCode"] = 200
        return json.loads(json.dumps(result))
    except HTTPException as e:
        raise e
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


#prescreen_example2 = EvaluatePrescreenRequest(**prescreen_example2)
#print(asyncio.run(EvaluatePrescreeningBulk(prescreen_example2)))