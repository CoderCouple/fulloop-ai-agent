from fastapi import FastAPI, HTTPException
from firebase_admin import credentials, firestore, initialize_app
import json
from langchain_openai import ChatOpenAI
from langchain_core.prompts import ChatPromptTemplate
from dotenv import load_dotenv
import os 


app1 = FastAPI()

# Initialize Firebase
cred = credentials.Certificate('serviceAccountKey_Prod.json')
initialize_app(cred)

# Firestore client
db = firestore.client()

def application(environ, start_response):
  if environ['REQUEST_METHOD'] == 'OPTIONS':
    start_response(
      '200 OK',
      [
        ('Content-Type', 'application/json'),
        ('Access-Control-Allow-Origin', '*'),
        ('Access-Control-Allow-Headers', 'Authorization, Content-Type'),
        ('Access-Control-Allow-Methods', 'POST'),
      ]
    )
    return ''

async def FormatExample(usr_id: str) -> str:
    interview_collection = db.collection("SessionState")
    query = interview_collection.where("userId", "==", usr_id)
    results = query.stream()
    
    # Fetch documents asynchronously
    doc = None
    for sdoc in results:
        doc = sdoc
        if doc.get("state.interviewType") == "PREPTO INTERN INTERVIEW":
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


async def EvaluateCoding(usr_id: str) -> str:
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
    )

    user_instruction = "Here is the input which  JSON: {input_json}. Please process it and provide a response in JSON format.".format(input_json=data_json)

    output_format = """The output JSON format is as follows:
    {
    'problem_solving': {
        'score': <number>,
        'feedback': <text>
    },
    'coding': {
        'score': <number>,
        'feedback': <text>
    },
    'time management': {
        'score': <number>,
        'feedback': <text>
    },
    'debugging': {
        'score': <number>,
        'feedback': <text>
    },
    'optimization': {
        'score': <number>,
        'feedback': <text>
    },
    'communication': {
        'score': <number>,
        'feedback': <text>
    }
    'summary': <text>
    }"""

    input_format = """The input JSON format is as follows (if any input field is empty, ignore it):
    {
    'code': <code as text>,
    'conversation': [
        {'value':<text>,
        'time':<time>,
        'role':<assistant(interviewer)/user(candidate)>},
        ...],
    'error': <error as text>,
    'space complexity': <text>,
    'time complexity': <text>,
    'output': <text>}"""


    template = ChatPromptTemplate.from_messages([
        ("system", "You are an assistant that evaluates coding interview performance. Given the candidate's code, conversation, encountered error, time and space complexity and output provide a score out of 10 and feedback for the following measures: problem solving, coding, time management, debugging, optimization and communication. Finally also provide a summary. Conversation comes with timestamps."),
        ("system","{input_format}"),
        ("system", "{output_format}"),
    ("user", "{user_instruction}")
    ])

    chain = template | llm

    response = chain.invoke(input= {"output_format":output_format,"input_format":input_format,"user_instruction":user_instruction})
    llm_response = response.content[response.content.find('{'):response.content.rfind('}')+1]
    
    return json.dumps(llm_response)

async def DemoData():
    users = ["user_2eqSTiMbspYFCPaXOVlZypErEgQ","user_2fQdfgppRFJXwee8xPaMFUyeSzr","user_2fRHdYswiyANe1f7szk8oqV0cLU","user_2fRF3acOTOLnGXu9LrkMDZgO87P"]
    requested_data = []
    for usr in users:
        requested_data.append(json.loads(await EvaluateCoding(usr)))
    
    return json.dumps(requested_data)


@app1.get("/evaluation")
async def get_coding_evaluation():
    try:
        result = await DemoData()
        print(result)
        return json.loads(result)
    except HTTPException as e:
        raise e
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))