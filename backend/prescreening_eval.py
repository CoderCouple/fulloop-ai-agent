from fastapi import FastAPI, HTTPException
import json
from langchain_openai import ChatOpenAI
from langchain_core.prompts import ChatPromptTemplate, FewShotPromptTemplate, PromptTemplate
from langchain_core.runnables import RunnableSequence
from dotenv import load_dotenv
import os
from evaluation_constants import prescreen_eval_input_format2, prescreen_system_prompt, prescreen_eval_output_format2, prescreen_example2
from schemas import EvaluatePrescreenRequest, PrescreenLLMOutput
import asyncio 


app3 = FastAPI()

def setup_chain():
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
    
    # Templates bellow are to support few shot examples
    example_prompt = PromptTemplate(
        input_variables=["input", "output"],
        template= "user input:\n{input}\n\noutput:\n{output}"
    )

    '''shot_template = FewShotPromptTemplate(
        examples= "just a place holder",
        example_prompt=example_prompt,
        prefix=template,
        input_variables=["prescreen_prompt","input_format","output_format","user_instruction"]
    )'''

    chain = template | llm
    #chain = shot_template | llm

    return chain

async def evaluate_prescreen(chain:RunnableSequence, userData:dict):
    # load input data to suitable format
    evaluation_measures = ["subjectMatterExpertise","primarySkillLevel","resumeAuthenticity","communication","conceptClarity"]
    user_input = json.dumps(userData)
    llm_response = chain.invoke(input={"prescreen_prompt":prescreen_system_prompt, "input_format":prescreen_eval_input_format2, "output_format":prescreen_eval_output_format2 , "user_instruction":user_input})
    llm_response["evaluation"] = {k:v for k,v in llm_response.items() if k in evaluation_measures}
    for key in evaluation_measures:
        del(llm_response[key])
    print(llm_response)
    print("==================")
    
    return llm_response

async def evaluate_prescreening_bulk(ansList:EvaluatePrescreenRequest):
    response = {}
    result = {"evaluations":[]}
    # get data and process initially
    data = ansList.interviews    #gives list of candidate info (ID+Qs)

    chain = setup_chain()

    # run through each example and call EvaluatePrescreen
    for user in data:
        userData = {}
        user = user.model_dump()
        # need to get resume

        userData["interview"] = user.get("interview", None)
        userData["jobDescription"] = ansList.jobDetails.jobDescription
        userData["primarySkill"] = ansList.jobDetails.topSkill
        userData["resumeDetails"] = user.get("resumeDetails", None)
        if userData["resumeDetails"] != None:
            del(userData["resumeDetails"]["name"])
            del(userData["resumeDetails"]["email"])
            del(userData["resumeDetails"]["contact"])
        evaluation = await evaluate_prescreen(chain, userData)
        evaluation["candidateId"] = user["candidateId"]
        result["evaluations"].append(evaluation)
    
    response["result"] = result

    return response

@app3.post("/evaluate")
async def get_prescreen_evaluation(request:EvaluatePrescreenRequest):
    try:
        result = await evaluate_prescreening_bulk(request)
        result["statusCode"] = 200
        return json.loads(json.dumps(result))
    except HTTPException as e:
        raise e
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


prescreen_example2 = EvaluatePrescreenRequest(**prescreen_example2)
print(asyncio.run(evaluate_prescreening_bulk(prescreen_example2)))