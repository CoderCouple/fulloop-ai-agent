import os
import requests
import json

def get_question_response(prompt, resume_text):
    api_key = os.getenv("OPENAI_API_KEY")
    endpoint = os.getenv("OPENAI_ENDPOINT")
    headers = {'Content-Type': 'application/json', 'Authorization': f'Bearer {api_key}'}

    messages = [
        {"role": "system", "content": prompt},
        {"role": "user", "content": resume_text}
    ]

    payload = {
        'model': 'gpt-4-turbo',
        'messages': messages,
        'max_tokens': 4096
    }

    try:
        response = requests.post(endpoint, headers=headers, json=payload)
        response.raise_for_status()
        api_result = response.json()
        
        
        if 'choices' in api_result and len(api_result['choices']) > 0:
            content = api_result['choices'][0]['message']['content'].strip()
        
            
            # Remove the code block delimiters if present
            if content.startswith("```json") and content.endswith("```"):
                content = content[7:-3].strip()  # Remove "```json" and "```"
            

            # Parse the content as JSON
            try:
                questions = json.loads(content)
            except json.JSONDecodeError as e:
                return {"error": f"JSON decode error: {str(e)}", "raw_content": content}

            if "questions" not in questions:
                return {"error": "Key 'questions' not found in the response", "raw_content": content}

            structured_response = {
                "questions": [
                    {
                        "question": question["question"],
                        "tags": list(question.get("tags", [])),  # Ensure tags are list, not set
                        "significanceFactor": question.get("significanceFactor", 1.0)
                    }
                    for question in questions["questions"]
                ]
            }
            return structured_response
        else:
            return {"error": "Invalid API response structure"}
    except requests.exceptions.RequestException as e:
        try:
            error_details = response.json()
        except json.JSONDecodeError:
            error_details = response.text
        return {"error": f"RequestException: {str(e)}", "details": error_details}
    except json.JSONDecodeError as e:
        return {"error": "Invalid JSON response"}
    except TypeError as e:
        return {"error": f"Type error: {str(e)}"}
