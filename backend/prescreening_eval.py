from fastapi import FastAPI, HTTPException
import json
from langchain_openai import ChatOpenAI
from langchain_core.prompts import ChatPromptTemplate, FewShotPromptTemplate, PromptTemplate
from langchain_core.runnables import RunnableSequence
from dotenv import load_dotenv
import os
from evaluation_constants import prescreen_eval_input_format2, prescreen_system_prompt, prescreen_eval_output_format2, llm_metrics_prompt1, llm_metrics_prompt2, prescreen_example2
from schemas import EvaluatePrescreenRequest, PrescreenLLMOutput, MetricsLLMOut1, MetricsLLMOut2
#import asyncio 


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

    chain = template | llm

    return chain

def get_metrics_chain(metric_list, interview):
    if metric_list is None:
        return None

    #template2 for list of metrics + interview -> metric evaluations
    prompt2 = PromptTemplate(input_variables=["metrics", "interview"] ,template=llm_metrics_prompt2)
    llm2 = ChatOpenAI(
            model="gpt-4o",
            temperature=0.1,
            max_tokens=None,
            timeout=None,
            max_retries=2,
            api_key=os.getenv('OPENAI_API_KEY')
        ).with_structured_output(MetricsLLMOut2, method="json_mode")
    
    chain2 = prompt2 | llm2
    #print("Invoking chain with input:", {"JD": jd})
    #print(chain.invoke({"JD":jd}))
    llm_response = chain2.invoke({"metrics":json.dumps(metric_list), "interview":json.dumps(interview)})

    return llm_response
    

async def evaluate_prescreen(chain:RunnableSequence, userData:dict):
    # load input data to suitable format
    evaluation_measures = ["subjectMatterExpertise","primarySkillLevel","resumeAuthenticity","communication","conceptClarity"]
    
    other_metrics = get_metrics_chain(userData["evalMetrics"], userData["interview"])
    del(userData["evalMetrics"])
    user_input = json.dumps(userData)
    llm_response = chain.invoke(input={"prescreen_prompt":prescreen_system_prompt, "input_format":prescreen_eval_input_format2, "output_format":prescreen_eval_output_format2 , "user_instruction":user_input})
    llm_response["evaluation"] = {k:v for k,v in llm_response.items() if k in evaluation_measures}
    if other_metrics is not None:
        llm_response["evaluation"]["otherMetrics"] = other_metrics
    for key in evaluation_measures:
        del(llm_response[key])
    
    return llm_response

async def evaluate_prescreening_bulk(ansList:EvaluatePrescreenRequest):
    response = {}
    result = {"evaluations":[]}
    # get data and process initially
    data = ansList.interviews    #gives list of candidate info (ID+Qs)
    metrics = ansList.jobDetails.evalMetrics
    #print(ansList.model_dump())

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
        userData["evalMetrics"] = metrics
        if userData["resumeDetails"] != None:
            del(userData["resumeDetails"]["name"])
            del(userData["resumeDetails"]["email"])
            del(userData["resumeDetails"]["contact"])
        evaluation = await evaluate_prescreen(chain, userData)
        evaluation["candidateId"] = user["candidateId"]
        result["evaluations"].append(evaluation)
    
    response["result"] = result

    print(response)
    return response

async def get_prescreen_evaluation(request:EvaluatePrescreenRequest):
    try:
        result =  await evaluate_prescreening_bulk(request)
        print(result)
        result["statusCode"] = 200
        return json.loads(json.dumps(result))
    except HTTPException as e:
        raise e
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


#prescreen_example2 = EvaluatePrescreenRequest(**prescreen_example2)
#print(asyncio.run(evaluate_prescreening_bulk(prescreen_example2)))
#asyncio.run(evaluate_prescreening_bulk(prescreen_example2))