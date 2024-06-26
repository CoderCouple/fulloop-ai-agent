from fastapi import FastAPI, HTTPException
from firebase_admin import credentials, firestore, initialize_app
import json


app = FastAPI()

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

@app.get("/codingInterview")
async def get_format_example(usr_id: str):
    try:
        result = await FormatExample(usr_id)
        return json.loads(result)
    except HTTPException as e:
        raise e
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))