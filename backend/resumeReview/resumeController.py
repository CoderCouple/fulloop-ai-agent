import concurrent.futures
from fastapi import FastAPI, HTTPException
from pydantic import BaseModel
import os
import pdfplumber
import requests
import json
import boto3
from io import BytesIO
import resumeReview.prompts.ResumeParsingPrompt as ResumeParsingPrompt
import resumeReview.prompts.EducationRatingPrompt as EducationRatingPrompt
import resumeReview.prompts.OverallPrompt as OverallPrompt
import resumeReview.prompts.CertificationPrompt as CertificationPrompt
import resumeReview.prompts.WorkExperiencePrompt as WorkExperiencePrompt
import resumeReview.prompts.RelevanceToJDPrompt as RelevanceToJDPrompt
from docx import Document

app2 = FastAPI()

class ResumeProcessingRequest(BaseModel):
    bucketName: str
    filePath: str
    fileName: str
    jobDescription: str

@app2.post("/evaluateIndividual")
async def process_resumes(request: ResumeProcessingRequest):
    # Fetch AWS credentials from environment variables
    aws_access_key_id = os.getenv("aws_access_key_id")
    aws_secret_access_key = os.getenv("aws_secret_access_key")
    aws_session_token = os.getenv("aws_session_token")
    aws_region = 'us-west-1'

    # Initialize S3 client
    s3 = boto3.client(
        's3',
        region_name=aws_region,
        # aws_access_key_id=aws_access_key_id,
        # aws_secret_access_key=aws_secret_access_key,
        # aws_session_token=aws_session_token
    )

    fileNameAbs = request.filePath+"/"+request.fileName
    # Fetch list of PDF files from S3 based on the directory prefix
    try:
        response = s3.list_objects_v2(Bucket=request.bucketName, Prefix=fileNameAbs)
        print(response)
        if 'Contents' not in response:
            raise HTTPException(status_code=404, detail="No files found in specified directory")
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to list files in S3: {str(e)}")

    # Map file extensions to their corresponding text extraction functions
    extract_text_functions = {
        '.pdf': extract_text_from_pdf,
        '.doc': extract_text_from_doc,
        '.docx': extract_text_from_doc
    }

    results = []
    for item in response['Contents']:
        file_extension = os.path.splitext(item['Key'])[1].lower()
        if file_extension in extract_text_functions:
            print(item['Key'])
            obj = s3.get_object(Bucket=request.bucketName, Key=item['Key'])
            with BytesIO(obj['Body'].read()) as file_stream:
                resume_text = extract_text_functions[file_extension](file_stream)
                if resume_text:
                    api_key = os.getenv("OPENAI_API_KEY")
                    endpoint = os.getenv("OPENAI_ENDPOINT")
                    process_result = process_resume_data(api_key, endpoint, resume_text, request.jobDescription, request.fileName)
                    print(process_result)
                    final_output = final_ratings(process_result, request.jobDescription)
                    results.append(final_output)
                else:
                    results.append({"error": "Failed to extract text", "fileName": item['Key']})
        else:
            results.append({"error": "Unsupported file type", "fileName": item['Key']})

    return {"result": {"evaluations": results}, "statusCode": 200}
     

def extract_text_from_pdf(pdf_file):
    """Extracts text from a PDF file stream."""
    text = ""
    try:
        with pdfplumber.open(pdf_file) as pdf:
            for page in pdf.pages:
                extracted_text = page.extract_text()
                if extracted_text:
                    text += extracted_text + "\n"
    except Exception as e:
        print(f"Failed to read PDF file: {e}")
        return None
    return text

def extract_text_from_doc(doc_file):
    """Extracts text from a DOC or DOCX file stream."""
    text = ""
    try:
        document = Document(doc_file)
        for paragraph in document.paragraphs:
            text += paragraph.text + "\n"
    except Exception as e:
        print(f"Failed to read DOC file: {e}")
        return None
    return text

def remove_prefix_suffix(filename, prefix):
    """Remove the prefix and suffix from the filename."""
    if filename.startswith(prefix):
        filename = filename[len(prefix):]

    dot_index = filename.rfind('.')
    if dot_index != -1:
        filename = filename[:dot_index]

    return filename

def getPromptResponse(prompt_name, prompt_text, resume_text, job_description, endpoint, api_key):
    headers = {'Content-Type': 'application/json', 'Authorization': f'Bearer {api_key}'}

    messages = [
        {"role": "system", "content": prompt_text},
        {"role": "user", "content": resume_text},
        {"role": "user", "content": job_description}
    ]
    payload = {'model': 'gpt-4-turbo', 'messages': messages, 'max_tokens': 1500, 'response_format': {'type': 'json_object'}}
    try:
        response = requests.post(endpoint, headers=headers, json=payload)
        response.raise_for_status()
        api_result = response.json()
        content = api_result['choices'][0]['message']['content'].strip()
        if content:
            prompt_response = json.loads(content)
            return {"prompt_name": prompt_name, "prompt_response": prompt_response}
        else:
            return {"prompt_name": prompt_name, "prompt_response": None}
    except requests.exceptions.RequestException as e:
        return {"prompt_name": prompt_name, "error": str(e)}
    except json.JSONDecodeError as e:
        return {"prompt_name": prompt_name, "error": "Invalid JSON response"}


def process_resume_data(api_key, endpoint, resume_text, job_description, file_name):
    """Processes the resume using the OpenAI API with specified prompts."""
    prompts = generate_prompts()
    evaluations = {}
    feedback = {}

    evaluations["resumeDetails"]= getPromptResponse("resumeDetails", prompts["resume_parsing"], resume_text, job_description, endpoint, api_key)["prompt_response"]

   # Use ThreadPoolExecutor to process prompts concurrently
    with concurrent.futures.ThreadPoolExecutor() as executor:
        future_to_prompt = {
            executor.submit(getPromptResponse, name, text, resume_text, job_description, endpoint, api_key): name 
            for name, text in prompts.items()
        }        

        for future in concurrent.futures.as_completed(future_to_prompt):
            result = future.result()
            if "prompt_response" in result and result["prompt_response"]:
                print(result["prompt_response"])
                for item in result["prompt_response"]:
                    if "resumeDetails" in item:
                        evaluations["resumeDetails"] = item
                    else:
                        if isinstance(item, dict):
                            for key, value in item.items():
                                if key.endswith("Match") or key in ["relevanceToJD", "education", "workExperience", "certifications"]:
                                    feedback[key] = value
            else:
                evaluations= {"error": result.get("error", "Unknown error"), "fileName": file_name}

    processed_data = {
        "fileName": file_name,
        "resumeDetails": evaluations["resumeDetails"] if evaluations else None,
        "resumeScores": feedback
    }

    return processed_data


def generate_prompts():
    return {
  "resume_parsing": json.dumps(ResumeParsingPrompt.RESUME_PARSING_PROMPT),

  "relevance_to_jd": json.dumps(RelevanceToJDPrompt.RELEVANCE_TO_JD_PROMPT) + """
    Take the below 3 examples to establish a baseline on how to evaluate each resume to generate ratings.
    Example 1: Low Relevance (1/10 Match)
    Input:
    Resume:
    Skills: HTML, CSS (basic understanding)
    Experience:
    Web Designer (1 year) - Designed website mockups using design software (e.g., Figma).
    Marketing Intern (1 year) - Created basic social media graphics.
    Education: Currently a university student.
    Job Description (JD):
    Role: Front-End Developer
    Skills Required: Proficient in HTML, CSS (including frameworks like Bootstrap or React), JavaScript (including libraries like jQuery)
    Experience Desired: 2+ years of experience in front-end development, building responsive web applications.
    Major Area: Front-End Development
    Output:
    {
      "relevanceToJD": 1.00,
      "Ratings": {
        "Skills Match": 1.00,
        "Experience Match": 1.00,
        "Education and Certifications Match": 1.00,
        "Major Area Match": 1.00
      }
      “relevanceToJDsummary”: “The candidate does not have any relevance to the job description.”
    }

    Example 2: Moderate Relevance (3.0/10 Match)
    Input:
    Resume:
    Skills: Python (basic), Data Analysis (Excel, SQL)
    Experience:
    Data Entry Specialist (2 years) - Managed data entry tasks and basic data analysis using Excel.
    Customer Service Representative (1 year) - Provided technical support to customers.
    Education: Bachelor's degree in Business Administration.
    Job Description (JD):
    Role: Data Analyst
    Skills Required: Proficient in Python, SQL, data visualization tools (e.g., Tableau)
    Experience Desired: 3+ years of experience in data analysis, preferably in a tech environment.
    Major Area: Data Analysis
    Output:
    {
      "relevanceToJD": 3.00,
      "Ratings": {
        "Skills Match": 3.00,
        "Experience Match": 3.00,
        "Education and Certifications Match": 3.00,
        "Major Area Match": 3.00
      }
      “relevanceToJDsummary”: “The candidate has a very minimal relevance to the job description as the skillsets and experience mentioned do not map to the job description. The candidate has experience in Python instead.”
    }

    Example 3: High Relevance (7.0/10 Match)
    Input:
    Resume:
    Skills: HTML, CSS (including frameworks like Bootstrap and Sass), JavaScript (including libraries like React and Redux)
    Experience:
    Front-End Developer (3 years) - Developed and maintained responsive web applications using modern frameworks and libraries. Experience with UI/UX best practices and accessibility.
    Web Development Intern (1 year) - Assisted senior developers with front-end tasks.
    Education: Bachelor's degree in Computer Science.
    Job Description (JD):
    Role: Front-End Developer
    Skills Required: Proficient in HTML, CSS (including frameworks), JavaScript (including modern libraries)
    Experience Desired: 2+ years of experience in front-end development, building responsive web applications.
    Major Area: Front-End Development
    Output:
    {
      "relevanceToJD": 7.50,
      "Ratings": {
        "Skills Match": 8.00,
        "Experience Match": 7.00,
        "Education and Certifications Match": 7.00,
        "Major Area Match": 8.00
      }
      “relevanceToJDsummary”: “The candidate has a very high relevance to the job description as the skillsets and experience mentioned match the requirements for the job.”
    }

    Important guideline: Make sure you give the output for each of the details I have asked from you. Do not leave anything out. This is extremely important. So, make sure to do a great job.
  """,

  "education_rating": json.dumps(EducationRatingPrompt.EDUCATION_RATING_PROMPT) + """
    Example 1: Low Relevance (2.0/10 Match)
    Input:
    Resume:
    Degrees: Associate Degree in Culinary Arts
    Institution: Local Community College
    Job Description (JD):
    Required Degree: Bachelor's in Computer Science
    Output:
    { "education": 2.0, 
      "educationSummary": "Associate Degree in Culinary Arts from a Local Community College is irrelevant to the requirement of a Bachelor's in Computer Science." }

    Example 2: Moderate Relevance (5.0/10 Match)
    Input:
    Resume:
    Degrees: Bachelor's Degree in Information Technology
    Institution: National University (Ranked 65 in the country)
    Job Description (JD):
    Required Degree: Bachelor's in Computer Science or related field
    Output:
    { "education": 5.0, 
      "educationSummary": "Bachelor's Degree in Information Technology from a National University (Ranked 65) is moderately relevant to the requirement of a Bachelor's in Computer Science or related field." }

    Example 3: High Relevance (8.0/10 Match)
    Input:
    Resume:
    Degrees: Master's Degree in Computer Science
    Institution: State University (Ranked 30 in the country)
    Job Description (JD):
    Required Degree: Bachelor's in Computer Science
    Output:
    { "education": 8.0, 
      "educationSummary": "Master's Degree in Computer Science from State University (Ranked 30) exceeds the requirement of a Bachelor's in Computer Science, offering high relevance." }

    Example 4: Perfect Relevance (10.0/10 Match)
    Input:
    Resume:
    Degrees: PhD in Computer Science
    Institution: Prestigious University (Ranked 10 globally)
    Job Description (JD):
    Required Degree: Master's in Computer Science
    Output:
    { "education": 10.0, 
      "educationSummary": "PhD in Computer Science from Prestigious University (Ranked 10 globally) exceeds the requirement of a Master's in Computer Science, offering perfect relevance." }

      Important guideline: Make sure you give the output for each of the details I have asked from you. Do not leave anything out. This is extremely important. So, make sure to do a great job.
  """,

  "work_experience_rating": json.dumps(WorkExperiencePrompt.WORK_EXPERIENCE_PROMPT) + """
    Take the following examples to set a baseline for your ratings on how to evaluate each resume:
    1. Rating: 2/10 (Average Work Experience)
    Resume Content:
    Role: Software Developer
    Company: Local Startup Tech Inc.
    Duration: June 2021 - Present (2 years)
    Responsibilities:
    - Maintenance of legacy code.
    - Minor bug fixes and performance improvements.
    Job Description (JD):
    Role Required: Senior Software Engineer
    Skills Required:
    - Expertise in building scalable web applications.
    - Leadership experience in managing a team.
    - Proficient in modern programming languages like Python, JavaScript, and Rust.
    Output:
    { "workExperience": 2.00,
      "workExperienceSummary": "The candidate's experience primarily involves maintenance and minor improvements, which does not align well with the senior role requiring expertise in scalable web applications, leadership, and modern programming languages." }

    2. Rating: 4.5/10 (Good Work Experience)
    Resume Content:
    Role: Web Developer
    Company: Mid-sized Tech Solutions Ltd.
    Duration: January 2019 - December 2022 (4 years)
    Responsibilities:
    - Developed features for e-commerce websites.
    - Collaborated with UX/UI teams to enhance website functionality.
    Job Description (JD):
    Role Required: Front-End Developer
    Skills Required:
    - Strong experience with JavaScript, HTML, CSS.
    - Experience with React and user-centric design.
    - Ability to work closely with UX/UI teams.
    Output:
    { "workExperience": 4.50, 
      "workExperienceSummary": "The candidate's experience in developing e-commerce website features and collaborating with UX/UI teams aligns moderately well with the front-end developer role, though specific experience with React is not mentioned." }

    3. Rating: 7.5/10 (Great Work Experience)
    Resume Content:
    Role: Senior Data Scientist
    Company: Leading Global Tech Firm
    Duration: March 2016 - Present (7 years)
    Responsibilities:
    - Led data-driven projects to optimize user engagement.
    - Developed predictive models that increased revenue by 20%.
    - Managed a team of data analysts and scientists.
    Job Description (JD):
    Role Required: Data Science Lead
    Skills Required:
    - Proven track record of leading data science projects.
    - Expertise in machine learning, Python, and SQL.
    - Strong leadership skills.
    Output:
    { "workExperience": 7.50, 
      "workExperienceSummary": "The candidate has extensive experience leading data-driven projects, developing predictive models, and managing teams, which closely matches the requirements for a Data Science Lead role." }

      Important guideline: Make sure you give the output for each of the details I have asked from you. Do not leave anything out. This is extremely important. So, make sure to do a great job.
  """,

  "certifications_rating": json.dumps(CertificationPrompt.CERTIFICATION_PROMPT) + """
    Take the following examples to set a baseline.
    Example 1: Low Relevance (2.0/10 Match)
    Input:
    Resume:
    Certifications: Certified Food Handler
    Job Description (JD):
    Required Certifications: Certified Network Administrator
    Output:
    { "certifications": 2.00, 
      "certificationsSummary": "The certification as a Certified Food Handler is not relevant to the required Certified Network Administrator certification." }

    Example 2: High Relevance (8.5/10 Match)
    Input:
    Resume:
    Certifications: Certified Information Systems Security Professional (CISSP)
    Job Description (JD):
    Required Certifications: CISSP or equivalent cybersecurity certification
    Output:
    { "certifications": 8.50, 
      "certificationsSummary": "The CISSP certification directly matches the required CISSP or equivalent cybersecurity certification, indicating a high level of relevance and industry recognition." }

      Important guideline: Make sure you give the output for each of the details I have asked from you. Do not leave anything out. This is extremely important. So, make sure to do a great job.
  """
    }

def final_ratings(data, job_description):
    """This function takes the processed data and returns the output from another function."""
    # Construct the prompt using the provided template
    prompt = json.dumps(OverallPrompt.getOverallRatingPrompt(job_description)) + '''
      1 example JSON output is as follows:

      {
          "fileName": "filename1",
          "resumeDetails": {
              "name": "name1",
              "email": "email1",
              "contact": "contact1",
              "university": "university1",
              "highestDegree": "highestDegree1",
              "course": [
                  "course1-1",
                  "course1-2"
              ],
              "workExperience": [
                  
                      {
                          "company": "company1",
                          "dates": "dates1",
                          "jobTitle": "jobTitle1",
                          "responsibilities": [
                              "responsibility1-1",
                              "responsibility1-2"
                          ]
                      }
                  
              ],
              "topSkills": [
                  "skill1-1",
                  "skill1-2"
              ],
              "certifications": []
          },
          "resumeScores": {
              "workExperience": 8.5,
              "certifications": 5.6,
              "relevanceToJD": 8.25,
              "overall": 8.5
          },
          "resumeFeedbacks": {
              "positives": [
                  "Strong educational background",
                  "Progressive work experience with increasing responsibilities",
                  "Expertise in multiple programming languages and frameworks",
                  "Experience in mentoring and task management"
              ],
              "negatives": [
                  "Lack of certifications",
                  "No specific mention of React experience"
              ],
              "overall": "Candidate 1 has a robust educational background and extensive work experience in software engineering. The roles showcase progressive responsibility and leadership, indicating strong technical and managerial skills. The lack of certifications is noted but not detrimental considering the breadth of practical experience.",
              "relevanceToJD": "Highly relevant skills and experience for the job description.",
              "education": "Strong educational background with relevant courses.",
              "workExperience": "Extensive experience with progressive responsibilities.",
              "certifications": "No certifications listed.",
              "detailedAnalysis": "Candidate 1 has a solid educational background with a Master of Computer Science degree from a reputable university. Possesses extensive work experience, demonstrating growth from an intern to a senior software engineer. Work includes designing high-scale systems, implementing critical features, and mentoring junior developers, indicating strong technical and leadership skills. Top skills are highly relevant to the job description, making a strong candidate for senior software engineering roles."
          }
      }
      '''

    print("Processed data")
    print(data)
    payload = {
        "model": "gpt-4-turbo",
        "messages": [
            {"role": "system", "content": prompt},
            {"role": "user", "content": json.dumps(data)}
        ],
        "max_tokens": 1500,
        "response_format": {"type": "json_object"}
    }

    api_key = os.getenv("OPENAI_API_KEY")
    endpoint = os.getenv("OPENAI_ENDPOINT")
    headers = {'Content-Type': 'application/json', 'Authorization': f'Bearer {api_key}'}

    try:
        response = requests.post(endpoint, headers=headers, json=payload)
        response.raise_for_status()
        api_result = response.json()
        print("Api result: ")
        #print(api_result)
        content = api_result['choices'][0]['message']['content'].strip()
        print(content)
        result_data = json.loads(content)
        return result_data

    except requests.exceptions.RequestException as e:
        print(f"Error calling API: {e}")
        return {"error": str(e)}
    except json.JSONDecodeError as e:
        print(f"JSON parsing error: {e}")
        return {"error": "Invalid JSON response"}
