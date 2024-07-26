from fastapi import FastAPI, HTTPException
from firebase_admin import credentials, firestore, initialize_app
import json
from langchain_openai import ChatOpenAI
from langchain_core.prompts import ChatPromptTemplate
from dotenv import load_dotenv
import os 
from evaluation_constants import coding_eval_output_format, coding_eval_input_format, coding_system_prompt
from schemas import CodingLLMOutput
import asyncio

app1 = FastAPI()

# Initialize Firebase
cred = credentials.Certificate('serviceAccountKey_Prod.json')
initialize_app(cred)

# Firestore client
db = firestore.client()


async def FormatExample(usr_id: str) -> str:
    interview_collection = db.collection("SessionState")
    query = interview_collection.where("userId", "==", usr_id)
    results = query.stream()
    
    # Fetch documents asynchronously
    doc = None
    for sdoc in results:
        doc = sdoc
        #if doc.get("state.interviewType") == "PREPTO INTERN INTERVIEW":
        break

    if doc is None:
        raise HTTPException(status_code=404, detail="Document not found")

    data = doc.to_dict()['state']
    output = {}
    output["code"] = data["code"]["content"]
    output["conversation"] = [{k: v for k, v in message.items() if k != 'type'} for message in data["conversations"] if message['role'] != 'system']
    output["error"] = data["code"]["standardError"]
    output["space complexity"] = data["code"]["spaceComplexity"]
    output["time complexity"] = data["code"]["timeComplexity"]
    output["output"] = data["code"]["output"]
    output["language"] = data["language"]["name"]

    return json.dumps(output)

@app1.get("/interview")
async def get_format_example(usr_id: str):
    try:
        result = await FormatExample(usr_id)
        return json.loads(result)
    except HTTPException as e:
        raise e
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


async def EvaluateCoding(usr_id: str):
    interview_data = await FormatExample(usr_id)
    data_json = json.loads(interview_data)

    load_dotenv()
    llm = ChatOpenAI(
        model="gpt-4o",
        temperature=0,
        max_tokens=None,
        timeout=None,
        max_retries=2,
        api_key=os.getenv('OPENAI_API_KEY'),
    ).with_structured_output(CodingLLMOutput,method="json_mode")

    user_instruction = "Here is the input JSON: {input_json}.".format(input_json=data_json)


    template = ChatPromptTemplate.from_messages([
        ("system", "{system_prompt}"),
        ("system","{input_format}"),
        ("system", "{output_format}"),
        ("user", "{user_instruction}")
    ])

    chain = template | llm

    response = chain.invoke(input= {"system_prompt":coding_system_prompt,"input_format":coding_eval_input_format,"output_format":coding_eval_output_format,"user_instruction":user_instruction})
    
    # Packaging into response format
    metrics = ["problemSolving", "coding", "timeManagement", "debugging", "optimization", "communication"]
    result = {"result":{}}
    response["evaluation"] = {k:v for k,v in response.items() if k in metrics}
    for k in metrics: del(response[k])
    result["result"] = response
    result["result"]["userId"] = usr_id

    return result

async def DemoData():
    result = {}
    users = ["user_2eqSTiMbspYFCPaXOVlZypErEgQ","user_2fQdfgppRFJXwee8xPaMFUyeSzr","user_2fRHdYswiyANe1f7szk8oqV0cLU","user_2fRF3acOTOLnGXu9LrkMDZgO87P"]
    evaluations = []
    for usr in users:
        evaluation = await EvaluateCoding(usr)
        evaluation["candidateId"] = usr
        evaluations.append(evaluation)
    result["result"] = {"evaluations":evaluations}
    
    return result


@app1.get("/evaluation")
async def get_coding_evaluation(usr_id:str = "user_2eqSTiMbspYFCPaXOVlZypErEgQ"):
    try:
        #result = await DemoData()
        result = await EvaluateCoding(usr_id)
        result["statusCode"] = 200
        return json.loads(json.dumps(result))
    except HTTPException as e:
        raise e
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


#print(asyncio.run(EvaluateCoding("user_2fRHdYswiyANe1f7szk8oqV0cLU")))