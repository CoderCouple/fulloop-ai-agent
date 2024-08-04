from services import OpenAIService

def getAIResponse(promptName, LLMOutput, systemPrompt, systemInput, userInputs = []):
    print("Inside getAIResponse. promptName = ", promptName)
    return { 
        "promptName": promptName,
        "promptResponse" : OpenAIService.getOpenAIResponse(LLMOutput, systemPrompt, systemInput, userInputs) 
    }