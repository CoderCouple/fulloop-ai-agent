from langchain_openai import ChatOpenAI
from langchain_core.prompts import ChatPromptTemplate
from dotenv import load_dotenv
import os

load_dotenv()

# OPENAI_API_KEY = '***REMOVED***'
OPENAI_API_KEY = os.getenv('OPENAI_API_KEY')

def getOpenAIResponse(LLMOutput, systemPrompt, systemInput, userInputs = []):
    print("Inside getOpenAIResponse. Preparing prompts...")
    llm = ChatOpenAI(
        model="gpt-4o",
        temperature=0,
        max_tokens=None,
        timeout=None,
        max_retries=2,
        api_key=OPENAI_API_KEY,
    ).with_structured_output(LLMOutput, method="json_mode")
    
    prompts = []
    if systemPrompt:
        prompts.append(("system", "{system_prompt}"))
    if systemInput:
        prompts.append(("system", "{system_input}"))
    if userInputs:
        for userInput in userInputs:
            prompts.append(("user", userInput))

    template = ChatPromptTemplate.from_messages(prompts)

    chain = template | llm

    response = chain.invoke(input={"system_prompt": systemPrompt, "system_input": systemInput})
    
    return response
