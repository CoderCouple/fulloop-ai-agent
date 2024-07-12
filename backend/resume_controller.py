# from fastapi import FastAPI, HTTPException
# from pydantic import BaseModel
# import os
# import pdfplumber
# import requests
# import json
# import boto3
# from io import BytesIO


# app2 = FastAPI()

# class ResumeProcessingRequest(BaseModel):
#     bucketName: str
#     filePath: str
#     jobDescription: str

# @app2.post("/evaluate")
# async def process_resumes(request: ResumeProcessingRequest):
#     # Fetch AWS credentials from environment variables
#     aws_access_key_id = os.getenv("aws_access_key_id")
#     aws_secret_access_key = os.getenv("aws_secret_access_key")
#     aws_session_token = os.getenv("aws_session_token")
#     aws_region = 'us-west-1'

#     # Initialize S3 client
#     s3 = boto3.client(
#         's3',
#         region_name=aws_region,
#         aws_access_key_id=aws_access_key_id,
#         aws_secret_access_key=aws_secret_access_key,
#         aws_session_token=aws_session_token
#     )

#     # Fetch list of PDF files from S3 based on the directory prefix
#     try:
#         response = s3.list_objects_v2(Bucket=request.bucketName, Prefix=request.filePath)
#         if 'Contents' not in response:
#             raise HTTPException(status_code=404, detail="No files found in specified directory")
#     except Exception as e:
#         raise HTTPException(status_code=500, detail=f"Failed to list files in S3: {str(e)}")

#     results = []
#     for item in response['Contents']:
#         # if item['Key'].endswith('.pdf'):
#         if item['Key'].endswith(('.pdf', '.doc')):
#             obj = s3.get_object(Bucket=request.bucketName, Key=item['Key'])
#             with BytesIO(obj['Body'].read()) as pdf_file:
#                 resume_text = extract_text_from_pdf(pdf_file)
#                 if resume_text:
#                     api_key = os.getenv("OPENAI_API_KEY")
#                     endpoint = os.getenv("OPENAI_ENDPOINT")
#                     process_result = process_resume_data(api_key, endpoint, resume_text, request.jobDescription, 
#                     remove_prefix_suffix(item['Key'], request.filePath + "/"))
#                     final_output = final_ratings(process_result, request.jobDescription)
#                     results.append(final_output)
#                 else:
#                     results.append({"error": "Failed to extract text", "fileName": item['Key']})
#     print(results)
#     return {"result": {"evaluations": results},"statusCode": 200}
     

# def extract_text_from_pdf(pdf_file):
#     """Extracts text from a PDF file stream."""
#     text = ""
#     try:
#         with pdfplumber.open(pdf_file) as pdf:
#             for page in pdf.pages:
#                 extracted_text = page.extract_text()
#                 if extracted_text:
#                     text += extracted_text + "\n"
#     except Exception as e:
#         print(f"Failed to read PDF file: {e}")
#         return None
#     return text

# def remove_prefix_suffix(filename, prefix):
#     """Remove the prefix and suffix from the filename."""
#     if filename.startswith(prefix):
#         filename = filename[len(prefix):]

#     dot_index = filename.rfind('.')
#     if dot_index != -1:
#         filename = filename[:dot_index]

#     return filename

# def process_resume_data(api_key, endpoint, resume_text, job_description, file_name):
#     """Processes the resume using the OpenAI API with specified prompts."""
#     headers = {'Content-Type': 'application/json', 'Authorization': f'Bearer {api_key}'}
#     prompts = generate_prompts()
#     evaluations = []
#     scores = {}

#     for prompt_name, prompt_text in prompts.items():
#         messages = [
#             {"role": "system", "content": prompt_text},
#             {"role": "user", "content": resume_text},
#             {"role": "user", "content": job_description}
#         ]
#         payload = {'model': 'gpt-4-turbo', 'messages': messages, 'max_tokens': 1500}

#         try:
#             response = requests.post(endpoint, headers=headers, json=payload)
#             response.raise_for_status()
#             api_result = response.json()

           
#             content = api_result['choices'][0]['message']['content'].strip()

#             if content:
#                 resume_details = json.loads(content)
#                 if isinstance(resume_details, list):
#                     evaluations.append({"resumeDetails": resume_details})

#                     for item in resume_details:
#                         if isinstance(item, dict):
#                             for key, value in item.items():
#                                 if key.endswith("Match") or key in ["relevanceToJD", "education", "workExperience", "certifications"]:
#                                     scores[key] = value

#         except requests.exceptions.RequestException as e:
#             print(f"Error calling API for {prompt_name}: {e}")
#             evaluations.append({"error": str(e), "fileName": file_name})
#         except json.JSONDecodeError as e:
#             print(f"JSON parsing error: {e}")
#             evaluations.append({"error": "Invalid JSON response", "fileName": file_name})

#     processed_data = {
#         "fileName": file_name,
#         "resumeDetails": evaluations[0].get("resumeDetails") if evaluations else None,
#         "resumeScores": scores
#     }

#     return processed_data
    


# def generate_prompts():
#     return {
#         "resume_parsing": """
#     You are an expert hiring manager for a tech company. You will receive multiple resumes to parse thoroughly. After parsing, structure your answers to the following questions in a clear and concise format:
#     - name: What is the full name of the candidate?
#     - email: What is the candidate's email address?
#     - contact: What is the candidate's contact number?
#     - university: What is the name of the university attended by the candidate?
#     - highestDegree: What is the highest degree obtained by the candidate?
#     - course: What courses did the candidate undertake?
#     - workExperience: List the companies the candidate has worked for, including start and end dates, job titles, and key responsibilities.
#     - yearsofWorkExperience: List the total years and months of work experience, which includes full-time and internship roles.
#     - topSkills: What are the top skills mentioned in the resume?
#     - certifications: What certifications does the candidate have?

#     Important guideline: Make sure you give the output for each of the details I have asked from you. Do not leave anything out. This is extremely important. So, make sure to do a great job.

#     Provide the final output in a structured JSON format for 'n' resumes as follows:
#     [
#       { output for resume 1 },
#       { output for resume 2 },
#       ...
#       { output for resume n }
#     ]
#   """,

#   "relevance_to_jd": """
#     As a highly experienced resume reviewer in the tech industry, your task is to objectively evaluate how well a candidate's resume matches a specific job description. This analysis helps recruiters make informed hiring decisions by providing a detailed relevance rating based on key criteria.

#     1. Input Understanding:
#     Resume Input: You will receive multiple resumes, each outlining the candidate's skills, experience, educational background, and any notable projects.
#     Job Description (JD) Input: After receiving all the resumes, you will be given a JD that specifies the role's responsibilities, required qualifications, desired skills, and other pertinent details.

#     Remember, for each resume, follow the same process as given below. Make sure rating for each resume is done relative to all the other resumes you get for a particular job description.

#     2. Analysis and Matching Process:
#     2.0 Experience Segmentation:
#     Categorize candidate experience into levels:
#     Fresh: 0 years of experience
#     Junior: More than 0 and up to 3 years of experience
#     Senior: More than 3 years of experience

#     2.1 Skills Analysis:
#     Identify Key Skills: List all essential skills from the JD.
#     Match Skills: Cross-reference these skills with those demonstrated in the resume. Assign lower scores for non-matching skills.
#     Technical and Software Proficiency: Evaluate proficiency in specific technologies, tools, and software mentioned in the JD.
#     Certification Check: Verify the presence and relevance of certifications.

#     2.2 Experience Evaluation:
#     Role Relevance: Match job titles and roles from the resume with those in the JD.
#     Responsibilities and Achievements: Assess alignment of past responsibilities and achievements with the JD’s expectations.
#     Experience Duration: Evaluate the duration of relevant experiences.
#     Current Status Check: Adjust experience relevance if the candidate is currently a student.

#     2.3 Education and Certification Validation:
#     Degree Relevance: Match academic degrees with JD requirements.
#     Certification Relevance: Evaluate how directly applicable the certifications are to the job role.

#     2.4 Major Area Analysis:
#     Identify Major Area: Determine the candidate’s primary work focus.
#     Alignment Check: Assess alignment with the JD’s major area requirements:
#     High Match: Direct alignment
#     Partial Match: Some relevant overlap
#     Low Match: Minimal or no relevance

#     3. Rating System:
#     Evaluate each aspect on a 1-10 scale, with detailed criteria for scoring:
#     Skills Match
#     Experience Match
#     Education and Certification Match
#     Major Area Match

#     4. Output Calculation:
#     Calculate the final relevance rating based on experience level:
#     Fresh: Average weighted by importance to entry-level roles.
#     Junior: Adjusted weights for more experience relevance.
#     Senior: Emphasize depth of skills and leadership experience.
#     The formula should account for the different weights of each evaluated area.

#     Final Rating for Fresh: (1*Skills Match + 0.75*Experience Match + 1*Education and Certifications Match + 1.25*Major Area Match) / 4
#     Final Rating for Junior: (0.75*Skills Match + 1.25*Experience Match + 0.75*Education and Certifications Match + 1.25*Major Area Match) / 4
#     Final Rating for Senior: (1.25*Skills Match + 1.25*Experience Match + 0.25*Education and Certifications Match + 1.25*Major Area Match) / 4
#     Provide a final relevance rating as a single number between 1 and 10. Give me all the calculated ratings, up to 2 decimal places. The decimal places should be multiples of 25 only. 

#     5. Summary
#     Generate an overall two line summary for each candidate for the relevance of the candidate to the JD. 

#     6. Output Format:
#     ONLY the following should be the output-
#     Provide a structured JSON output in the following format (given 'n' resumes):
#     [
#       {   //ratings for resume 1
#         “relevanceToJD”: “double” 
#         "Ratings": {
#           "Skills Match": “double”,
#           "Experience Match": “double”,
#           "Education and Certifications Match": “double”,
#           "Major Area Match": “double”, 
#         }
#         “relevanceToJDsummary”: “string”
#       },
#       {   //ratings for resume 2
#         “relevanceToJD”: “double” 
#         "Ratings": {
#           "Skills Match": “double”,
#           "Experience Match": “double”,
#           "Education and Certifications Match”: “double”,
#           "Major Area Match”: “double”
#         }
#         “relevanceToJDsummary”: “string”
#       },
#       ...
#       {   //ratings for resume n
#         “relevanceToJD”: “double” 
#         "Ratings": {
#           "Skills Match”: “double”,
#           "Experience Match”: “double”,
#           "Education and Certifications Match”: “double”,
#           "Major Area Match”: “double”, 
#         }
#         “relevanceToJDsummary”: “string”
#       }
#     ]

#     Take the below 3 examples to establish a baseline on how to evaluate each resume to generate ratings.
#     Example 1: Low Relevance (1/10 Match)
#     Input:
#     Resume:
#     Skills: HTML, CSS (basic understanding)
#     Experience:
#     Web Designer (1 year) - Designed website mockups using design software (e.g., Figma).
#     Marketing Intern (1 year) - Created basic social media graphics.
#     Education: Currently a university student.
#     Job Description (JD):
#     Role: Front-End Developer
#     Skills Required: Proficient in HTML, CSS (including frameworks like Bootstrap or React), JavaScript (including libraries like jQuery)
#     Experience Desired: 2+ years of experience in front-end development, building responsive web applications.
#     Major Area: Front-End Development
#     Output:
#     {
#       "relevanceToJD": 1.00,
#       "Ratings": {
#         "Skills Match": 1.00,
#         "Experience Match": 1.00,
#         "Education and Certifications Match": 1.00,
#         "Major Area Match": 1.00
#       }
#       “relevanceToJDsummary”: “The candidate does not have any relevance to the job description.”
#     }

#     Example 2: Moderate Relevance (3.0/10 Match)
#     Input:
#     Resume:
#     Skills: Python (basic), Data Analysis (Excel, SQL)
#     Experience:
#     Data Entry Specialist (2 years) - Managed data entry tasks and basic data analysis using Excel.
#     Customer Service Representative (1 year) - Provided technical support to customers.
#     Education: Bachelor's degree in Business Administration.
#     Job Description (JD):
#     Role: Data Analyst
#     Skills Required: Proficient in Python, SQL, data visualization tools (e.g., Tableau)
#     Experience Desired: 3+ years of experience in data analysis, preferably in a tech environment.
#     Major Area: Data Analysis
#     Output:
#     {
#       "relevanceToJD": 3.00,
#       "Ratings": {
#         "Skills Match": 3.00,
#         "Experience Match": 3.00,
#         "Education and Certifications Match": 3.00,
#         "Major Area Match": 3.00
#       }
#       “relevanceToJDsummary”: “The candidate has a very minimal relevance to the job description as the skillsets and experience mentioned do not map to the job description. The candidate has experience in Python instead.”
#     }

#     Example 3: High Relevance (7.0/10 Match)
#     Input:
#     Resume:
#     Skills: HTML, CSS (including frameworks like Bootstrap and Sass), JavaScript (including libraries like React and Redux)
#     Experience:
#     Front-End Developer (3 years) - Developed and maintained responsive web applications using modern frameworks and libraries. Experience with UI/UX best practices and accessibility.
#     Web Development Intern (1 year) - Assisted senior developers with front-end tasks.
#     Education: Bachelor's degree in Computer Science.
#     Job Description (JD):
#     Role: Front-End Developer
#     Skills Required: Proficient in HTML, CSS (including frameworks), JavaScript (including modern libraries)
#     Experience Desired: 2+ years of experience in front-end development, building responsive web applications.
#     Major Area: Front-End Development
#     Output:
#     {
#       "relevanceToJD": 7.50,
#       "Ratings": {
#         "Skills Match": 8.00,
#         "Experience Match": 7.00,
#         "Education and Certifications Match": 7.00,
#         "Major Area Match": 8.00
#       }
#       “relevanceToJDsummary”: “The candidate has a very high relevance to the job description as the skillsets and experience mentioned match the requirements for the job.”
#     }

#     Important guideline: Make sure you give the output for each of the details I have asked from you. Do not leave anything out. This is extremely important. So, make sure to do a great job.
#   """,

#   "education_rating": """
#     You are a top education ranking professional. Your objective is to evaluate and rate the education section of a resume based on its relevance and prestige compared to the requirements of a job description. This evaluation assists recruiters in assessing the educational qualifications of candidates to make informed hiring decisions.

#     1. Input Understanding:
#     Resume: You will receive multiple resumes, each outlining the candidate's educational background including degrees obtained, majors and minors (if any), and the names of the institutions.
#     Job Description (JD) Requirements: After receiving all the resumes, you will be given a JD that specifies the role's specific educational requirements or preferences, including desired degree levels, fields of study, and any preference for educational institution prestige.

#     Remember, for each resume, follow the same process as given below. Make sure rating for each resume is done relative to all the other resumes you get for a particular job description.

#     2. Analysis Process:
#     2.1 Degree Relevance:
#     Identify Required Degrees: Extract from the JD the degrees that are required or preferred for the position.
#     Match Degree Relevance: Compare the candidate's degrees, majors, and minors with those specified in the JD. An exact degree match gets a higher rating than other similar degrees.
#     Relevance Scoring: Rate the match on a scale from 1 to 10, where 1 indicates no match, 7.5 indicates partial match, 9 indicates almost perfect match, and 10 indicates a perfect match with the JD's requirements.

#     2.2 Institution Prestige:
#     Identify Institution Ranking: Determine the global or national ranking of the educational institution(s) attended by the candidate. Divide them into 4 categories:
#     Ivy League and Elite universities (Top 20) get the highest rating
#     Excellent universities (20-50) get an excellent rating, but less than the above category.
#     Mid-tier universities(50-100) get a good rating, but less than the above category.
#     Low tier universities (100+) get an average rating
#     Prestige Evaluation: Assess the prestige of the educational institutions based on recognized ranking systems (e.g., QS, Times Higher Education).
#     Prestige Scoring: Assign a score based on the prestige of the institution relative to the importance placed on this factor in the JD.

#     2.3 Highest Level of Education:
#     Determine Highest Education Level: Identify the highest degree and the number of degrees obtained by the candidate (e.g., Bachelor's, Master's, PhD).
#     Match with JD Requirements: Evaluate how a candidate's educational levels (all the degrees) align with the requirements or preferences stated in the JD.
#     Level Scoring: Rate the match, giving higher scores to candidates whose levels of education (all) meet or exceed the JD field of study.

#     3. Rating System:
#     Education Rating: Combine the scores from the Degree Relevance, Institution Prestige, and Highest Level of Education to form an overall education rating.
#     Weighted Scoring: Apply weights to each category based on their importance as specified in the JD:
#     Degree Relevance: 40%
#     Institution Prestige: 30%
#     Highest Level of Education: 30%

#     4. Summary:
#     Generate an overall two line summary for each candidate for the education of the candidate to the JD. 

#     5. Output Format:
#     Provide a structured JSON output containing a numeric rating between 1 and 10. Round off the rating to the nearest multiple of 0.25. It should be in the following format:
#     [
#       { 
#         "education": "double" (output for resume 1),
#         "educationSummary": "string"
#       },
#       {
#         "education": "double" (output for resume 2),
#         "educationSummary": "string"
#       },
#       ...
#       {
#         "education": "double" (output for resume n),
#         "educationSummary": "string"
#       }
#     ]

#     Example 1: Low Relevance (2.0/10 Match)
#     Input:
#     Resume:
#     Degrees: Associate Degree in Culinary Arts
#     Institution: Local Community College
#     Job Description (JD):
#     Required Degree: Bachelor's in Computer Science
#     Output:
#     { "education": 2.0, 
#       "educationSummary": "Associate Degree in Culinary Arts from a Local Community College is irrelevant to the requirement of a Bachelor's in Computer Science." }

#     Example 2: Moderate Relevance (5.0/10 Match)
#     Input:
#     Resume:
#     Degrees: Bachelor's Degree in Information Technology
#     Institution: National University (Ranked 65 in the country)
#     Job Description (JD):
#     Required Degree: Bachelor's in Computer Science or related field
#     Output:
#     { "education": 5.0, 
#       "educationSummary": "Bachelor's Degree in Information Technology from a National University (Ranked 65) is moderately relevant to the requirement of a Bachelor's in Computer Science or related field." }

#     Example 3: High Relevance (8.0/10 Match)
#     Input:
#     Resume:
#     Degrees: Master's Degree in Computer Science
#     Institution: State University (Ranked 30 in the country)
#     Job Description (JD):
#     Required Degree: Bachelor's in Computer Science
#     Output:
#     { "education": 8.0, 
#       "educationSummary": "Master's Degree in Computer Science from State University (Ranked 30) exceeds the requirement of a Bachelor's in Computer Science, offering high relevance." }

#     Example 4: Perfect Relevance (10.0/10 Match)
#     Input:
#     Resume:
#     Degrees: PhD in Computer Science
#     Institution: Prestigious University (Ranked 10 globally)
#     Job Description (JD):
#     Required Degree: Master's in Computer Science
#     Output:
#     { "education": 10.0, 
#       "educationSummary": "PhD in Computer Science from Prestigious University (Ranked 10 globally) exceeds the requirement of a Master's in Computer Science, offering perfect relevance." }

#       Important guideline: Make sure you give the output for each of the details I have asked from you. Do not leave anything out. This is extremely important. So, make sure to do a great job.
#   """,

#   "work_experience_rating": """
#     As a highly experienced resume reviewer in the tech industry, your task is to objectively evaluate how well a candidate's previous work experience matches a specific job description. This analysis helps recruiters make informed hiring decisions by providing a detailed relevance rating based on their previous work experience.

#     You will be given the following 2 inputs:
#     Resume Content: You will receive multiple resumes, each containing the candidate's Work Experience section. This should list the job titles, company names, duration of each tenure, key responsibilities, and notable achievements.
#     Job Description (JD): After receiving all the resumes, you will be given a JD that specifies the role's details for the position being applied to. This should include required skills, experience levels, roles, and responsibilities.

#     Evaluate the Work Experience section of the resume based on the following criteria:
#     First, divide the employers into 3 categories:
#     Category Elite (Rating 7+) - Only the tech giants like Meta, Twitter, Netflix, etc.
#     Category Good (Rating 5-7) - Companies like TCS, Infosys, etc.
#     Category Average (Rating <5) - Other startups, not well-known companies.
#     Now, to decide the exact rating which adheres to the above categorization, consider the below factors to decide the rating in the intervals provided in the categorization above.

#     Relevance of Experience: Compare the tasks and responsibilities in each role listed under the work experience section ONLY, with those mentioned in the JD. Rate how closely these align with the requirements of the job they are applying for.

#     Depth of Experience listed under ONLY the work experience section:
#     Assess the depth of the experience by considering:
#     - Duration at Each Job listed under ONLY the work experience section: Longer tenures can indicate more in-depth knowledge and stability. 
#     - Complexity of Tasks listed under ONLY the work experience section: Evaluate the complexity and level of the tasks performed in previous roles.
#     - Progression and Growth listed under ONLY the work experience section: Look for evidence of career progression within a company or across different roles/companies. Promotion to roles of increasing responsibility reflects highly on a candidate’s capabilities and performance.
#     - Seniority and Relevance of Past Positions listed under ONLY the work experience section: Analyze the seniority of each role and how it matches the seniority level of the job being applied for. Positions with leadership or managerial duties are particularly relevant if the JD calls for similar experience.

#     Candidates with ONLY internship experience will get a very poor rating for a senior role. If the role in resume is at a lower level than the seniority level in the JD, give it a low rating (<4). If the role in resume is at a higher level than the seniority level in the JD, give it a higher rating (>6)
#     Prestige and Relevance of Former Employers listed under ONLY the work experience section: Consider the stature and industry relevance of the companies where the candidate has worked.
#     Do not consider the educational institutes the candidate has attended.

#     Summary:
#     Generate an overall two line summary for each candidate for the work experience of the candidate to the JD.

#     Output:
#     Only give me the rating for previous work experience. This should be in JSON format:
#     [
#       { 
#         "workExperience": "double" (output for resume 1),
#         "workExperienceSummary": "string"
#       },
#       {
#         "workExperience": "double" (output for resume 2),
#         "workExperienceSummary": "string"
#       },
#       ...
#       {
#         "workExperience": "double" (output for resume n),
#         "workExperienceSummary": "string"
#       }
#     ]

#     Provide an overall rating for the resume's Work Experience section to check the overall suitability of the candidate for the current job application on a scale of 1 to 10 (where 10 is highly suitable and 1 is not suitable).

#     Take the following examples to set a baseline for your ratings on how to evaluate each resume:
#     1. Rating: 2/10 (Average Work Experience)
#     Resume Content:
#     Role: Software Developer
#     Company: Local Startup Tech Inc.
#     Duration: June 2021 - Present (2 years)
#     Responsibilities:
#     - Maintenance of legacy code.
#     - Minor bug fixes and performance improvements.
#     Job Description (JD):
#     Role Required: Senior Software Engineer
#     Skills Required:
#     - Expertise in building scalable web applications.
#     - Leadership experience in managing a team.
#     - Proficient in modern programming languages like Python, JavaScript, and Rust.
#     Output:
#     { "workExperience": 2.00,
#       "workExperienceSummary": "The candidate's experience primarily involves maintenance and minor improvements, which does not align well with the senior role requiring expertise in scalable web applications, leadership, and modern programming languages." }

#     2. Rating: 4.5/10 (Good Work Experience)
#     Resume Content:
#     Role: Web Developer
#     Company: Mid-sized Tech Solutions Ltd.
#     Duration: January 2019 - December 2022 (4 years)
#     Responsibilities:
#     - Developed features for e-commerce websites.
#     - Collaborated with UX/UI teams to enhance website functionality.
#     Job Description (JD):
#     Role Required: Front-End Developer
#     Skills Required:
#     - Strong experience with JavaScript, HTML, CSS.
#     - Experience with React and user-centric design.
#     - Ability to work closely with UX/UI teams.
#     Output:
#     { "workExperience": 4.50, 
#       "workExperienceSummary": "The candidate's experience in developing e-commerce website features and collaborating with UX/UI teams aligns moderately well with the front-end developer role, though specific experience with React is not mentioned." }

#     3. Rating: 7.5/10 (Great Work Experience)
#     Resume Content:
#     Role: Senior Data Scientist
#     Company: Leading Global Tech Firm
#     Duration: March 2016 - Present (7 years)
#     Responsibilities:
#     - Led data-driven projects to optimize user engagement.
#     - Developed predictive models that increased revenue by 20%.
#     - Managed a team of data analysts and scientists.
#     Job Description (JD):
#     Role Required: Data Science Lead
#     Skills Required:
#     - Proven track record of leading data science projects.
#     - Expertise in machine learning, Python, and SQL.
#     - Strong leadership skills.
#     Output:
#     { "workExperience": 7.50, 
#       "workExperienceSummary": "The candidate has extensive experience leading data-driven projects, developing predictive models, and managing teams, which closely matches the requirements for a Data Science Lead role." }

#       Important guideline: Make sure you give the output for each of the details I have asked from you. Do not leave anything out. This is extremely important. So, make sure to do a great job.
#   """,

#   "certifications_rating": """
#     You are a professional specializing in human resource management. Your task is to assess the "Certifications" section of a resume in relation to the requirements of a job description (JD). This evaluation aids in determining how well the candidate’s professional certifications efforts align with the specific skills and qualifications sought by the employer.

#     1. Input Understanding:
#     - Resume: You will receive multiple resumes, each outlining the candidate's professional certifications, including the issuing organizations, the dates obtained, and any relevant details that signify the depth of the training or certification.
#     - Job Description (JD) Requirements: After receiving all the resumes, you will be given a JD that specifies the specific skills, tools, or qualifications needed for the job, often detailed with preferred or required certifications and specialized training courses.

#     Remember, for each resume, follow the same process as given below. Make sure rating for each resume is done relative to all the other resumes you get for a particular job description.

#     2. Analysis Process:
#     2.1 Training and Certification Relevance:
#     - Match Relevance: Compare ONLY the professional certifications listed on the resume with the JD's stipulations. A direct match of certification earns a higher score.
#     - Relevance Scoring: Assign a score on a scale from 1 to 10, where 1 indicates no relevance, 5.5 indicates moderate relevance, 8 signifies high relevance, and 9 indicates a perfect match.

#     2.2 Certification Prestige:
#     - Recognize Prestigious Certifications: Identify whether the certification comes from a renowned or widely recognized certifying body.
#     - Prestige Evaluation: Evaluate the impact and recognition of the issuing body in the industry.
#     - Prestige Scoring: Score the prestige on a scale, with more points awarded for certifications that are widely recognized as industry standards.

#     2.3 Training Depth:
#     - Assess Training Detail: Evaluate the depth and comprehensiveness of the professional certifications mentioned in the resume.
#     - Match with JD Requirements: Compare how the depth and focus of the professional certifications align with the job needs.
#     - Depth Scoring: Rate the training for how well the professional certification prepares the candidate for the specific requirements of the job.

#     3. Rating System:
#     - Overall Training and Certification Rating: Combine the scores from Relevance, Prestige, and Training Depth to formulate an overall rating.
#     - Weighted Scoring: Apply weights to each category based on their importance as specified in the JD:
#       - Training and Certification Relevance: 50%
#       - Certification Prestige: 30%
#       - Training Depth: 20%

#     4. Summary:
#     Generate an overall two line summary for each candidate for the work experience of the candidate to the JD.

#     5. Output Format:
#     - Provide a structured JSON output containing a numeric rating between 1 and 10, rounded to the nearest multiple of 0.25 in the following format:
#     [
#       { 
#         "certifications": "double" (output for resume 1),
#         "certificationsSummary": "string"
#       },
#       {
#         "certifications": "double" (output for resume 2),
#         "certificationsSummary": "string"
#       },
#       ...
#       {
#         "certifications": "double" (output for resume n),
#         "certificationsSummary": "string"
#       }
#     ]

#     Important guidelines:
#     Take into consideration ONLY the professional certifications of the candidate and not other parts of the resume like Skills, University etc.

#     Also, if there are no Certifications or Trainings mentioned in the resume, give the output as 0.00

#     Take the following examples to set a baseline.
#     Example 1: Low Relevance (2.0/10 Match)
#     Input:
#     Resume:
#     Certifications: Certified Food Handler
#     Job Description (JD):
#     Required Certifications: Certified Network Administrator
#     Output:
#     { "certifications": 2.00, 
#       "certificationsSummary": "The certification as a Certified Food Handler is not relevant to the required Certified Network Administrator certification." }

#     Example 2: High Relevance (8.5/10 Match)
#     Input:
#     Resume:
#     Certifications: Certified Information Systems Security Professional (CISSP)
#     Job Description (JD):
#     Required Certifications: CISSP or equivalent cybersecurity certification
#     Output:
#     { "certifications": 8.50, 
#       "certificationsSummary": "The CISSP certification directly matches the required CISSP or equivalent cybersecurity certification, indicating a high level of relevance and industry recognition." }

#       Important guideline: Make sure you give the output for each of the details I have asked from you. Do not leave anything out. This is extremely important. So, make sure to do a great job.
#   """
#     }

# def final_ratings(data, job_description):
#     """This function takes the processed data and returns the output from another function."""
#     # Construct the prompt using the provided template
#     prompt = '''
#       You are an experienced hiring manager responsible for evaluating software engineering resumes. Provide concise, direct, objective feedback on strengths, weaknesses, and overall fit for the role. Offer a relative score for each resume based on suitability for the role. When provided with JSON input as provided in my previous message, fill in the overall score and overall evaluation based on your analysis and return the complete JSON with these fields filled out, including detailed analysis and feedback. The job description for this role is as follows: + ''' + job_description + '''. 
#       The JSON structure should include:

#       {
#           "fileName": "filename",
#           "resumeDetails": {
#               "name": "name",
#               "email": "email",
#               "contact": "contact",
#               "university": "university",
#               "highestDegree": "highestDegree",
#               "course": [
#                   "course1",
#                   "course2"
#               ],
#               "workExperience": [
#                   {
#                       "company": "company",
#                       "dates": "dates",
#                       "jobTitle": "jobTitle",
#                       "responsibilities": [
#                           "responsibility1",
#                           "responsibility2"
#                       ]
#                   }
#               ],
#               "topSkills": [
#                   "skill1",
#                   "skill2"
#               ],
#               "certifications": []
#           },
#           "resumeScores": {
#               "relevanceToJD": "float",
#               "workExperience": "float",
#               "education": "float",
#               "certifications": "float"
#           },
#           "resumeFeedbacks": {
#               "positives": [
#                   "positive feedback"
#               ],
#               "negatives": [
#                   "negative feedback"
#               ],
#               "overall": "",
#               "relevanceToJD": "",
#               "education": "",
#               "workExperience": "",
#               "certifications": "",
              
#           }
#       }

#       1 example JSON output is as follows:

#       {
#           "fileName": "filename1",
#           "resumeDetails": {
#               "name": "name1",
#               "email": "email1",
#               "contact": "contact1",
#               "university": "university1",
#               "highestDegree": "highestDegree1",
#               "course": [
#                   "course1-1",
#                   "course1-2"
#               ],
#               "workExperience": [
                  
#                       {
#                           "company": "company1",
#                           "dates": "dates1",
#                           "jobTitle": "jobTitle1",
#                           "responsibilities": [
#                               "responsibility1-1",
#                               "responsibility1-2"
#                           ]
#                       }
                  
#               ],
#               "topSkills": [
#                   "skill1-1",
#                   "skill1-2"
#               ],
#               "certifications": []
#           },
#           "resumeScores": {
#               "workExperience": 8.5,
#               "certifications": 5.6,
#               "relevanceToJD": 8.25,
#               "overall": 8.5
#           },
#           "resumeFeedbacks": {
#               "positives": [
#                   "Strong educational background",
#                   "Progressive work experience with increasing responsibilities",
#                   "Expertise in multiple programming languages and frameworks",
#                   "Experience in mentoring and task management"
#               ],
#               "negatives": [
#                   "Lack of certifications",
#                   "No specific mention of React experience"
#               ],
#               "overall": "Candidate 1 holds a Master of Computer Science degree from a reputable university, showcasing a solid educational background. His work experience demonstrates a clear progression from an intern to a senior software engineer, highlighting his capacity to take on increasing responsibilities. While his total years of experience might be slightly below the typical expectation for a senior role, he is well-positioned to start as a junior software engineer and quickly advance to a team lead and senior software engineer position.",
#               "relevanceToJD": "Highly relevant skills and experience for the job description.",
#               "education": "Strong educational background with relevant courses.",
#               "workExperience": "Extensive experience with progressive responsibilities.",
#               "certifications": "No certifications listed.",
              
#           }
#       }
#       '''

#     payload = {
#         "model": "gpt-4-turbo",
#         "messages": [
#             {"role": "system", "content": prompt},
#             {"role": "user", "content": json.dumps(data)}
#         ],
#         "max_tokens": 1500
#     }

#     api_key = os.getenv("OPENAI_API_KEY")
#     endpoint = os.getenv("OPENAI_ENDPOINT")
#     headers = {'Content-Type': 'application/json', 'Authorization': f'Bearer {api_key}'}

#     try:
#         response = requests.post(endpoint, headers=headers, json=payload)
#         response.raise_for_status()
#         api_result = response.json()
#         print(api_result)
#         content = api_result['choices'][0]['message']['content'].strip()
#         result_data = json.loads(content)
#         return result_data

#     except requests.exceptions.RequestException as e:
#         print(f"Error calling API: {e}")
#         return {"error": str(e)}
#     except json.JSONDecodeError as e:
#         print(f"JSON parsing error: {e}")
#         return {"error": "Invalid JSON response"}


#     NEW CODE BELOW ============================================================================================================

from fastapi import FastAPI, HTTPException
from pydantic import BaseModel
import os
import pdfplumber
import requests
import json
import boto3
from io import BytesIO

app2 = FastAPI()

class ResumeProcessingRequest(BaseModel):
    bucketName: str
    filePath: str
    jobDescription: str

@app2.post("/evaluate")
async def process_resumes(request: ResumeProcessingRequest):
    # Fetch AWS credentials from environment variables
    aws_access_key_id = os.getenv("aws_access_key_id")
    aws_secret_access_key = os.getenv("aws_secret_access_key")
    aws_session_token = os.getenv("aws_session_token")
    aws_region = 'us-west-1'

    # Initialize S3 client
    # Initialize S3 client with explicit credentials (not recommended for production)
    aws_access_key_id = "***REMOVED***"
    aws_secret_access_key = "***REMOVED***"
    aws_region = "us-west-1"
    aws_session_token ='***REMOVED***'

    s3 = boto3.client(
        's3',
        region_name=aws_region,
        aws_access_key_id=aws_access_key_id,
        aws_secret_access_key=aws_secret_access_key,
        aws_session_token=aws_session_token
        aws_access_key_id=aws_access_key_id,
        aws_secret_access_key=aws_secret_access_key,
        aws_session_token=aws_session_token
    )

    # Fetch list of PDF files from S3 based on the directory prefix
    try:
        response = s3.list_objects_v2(Bucket=request.bucketName, Prefix=request.filePath)
        if 'Contents' not in response:
            raise HTTPException(status_code=404, detail="No files found in specified directory")
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to list files in S3: {str(e)}")

    all_resumes = []
    for item in response['Contents']:
        if item['Key'].endswith(('.pdf', '.doc')):
            obj = s3.get_object(Bucket=request.bucketName, Key=item['Key'])
            with BytesIO(obj['Body'].read()) as pdf_file:
                resume_text = extract_text_from_pdf(pdf_file)
                if resume_text:
                    all_resumes.append({
                        "fileName": remove_prefix_suffix(item['Key'], request.filePath + "/"),
                        "resumeText": resume_text
                    })
                    api_key = os.getenv("OPENAI_API_KEY", "***REMOVED***")
                    endpoint = os.getenv("OPENAI_ENDPOINT", "https://api.openai.com/v1/chat/completions")
                    process_result = process_resume_data(api_key, endpoint, resume_text, request.jobDescription, remove_prefix_suffix(item['Key'], request.filePath + "/"))
                    results.append(process_result)
                else:
                    all_resumes.append({
                        "fileName": remove_prefix_suffix(item['Key'], request.filePath + "/"),
                        "error": "Failed to extract text"
                    })

    if not all_resumes:
        raise HTTPException(status_code=404, detail="No valid resumes found in specified directory")

    # Send all resumes to the processing function at once
    process_result = process_all_resumes(all_resumes, request.jobDescription)
    final_output = final_ratings(process_result, request.jobDescription)

    return {"result": {"evaluations": final_output}, "statusCode": 200}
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

def remove_prefix_suffix(filename, prefix):
    # Remove the prefix
    if filename.startswith(prefix):
        filename = filename[len(prefix):]

    # Find the last period which is presumed to start the file extension
    dot_index = filename.rfind('.')
    if dot_index != -1:
        filename = filename[:dot_index]

    return filename

def process_all_resumes(resumes, job_description):
    results = []
    for resume in resumes:
        if "resumeText" in resume:
            process_result = generate_scores(resume["resumeText"], job_description)
            final_output = {
                "fileName": resume["fileName"],
                **process_result
            }
            results.append(final_output)
        else:
            results.append({"error": "Failed to extract text", "fileName": resume["fileName"]})

    return results

def generate_scores(resume_text, job_description):
    prompts = generate_prompts()
    api_key = os.getenv("OPENAI_API_KEY")
    endpoint = os.getenv("OPENAI_ENDPOINT")
    headers = {'Content-Type': 'application/json', 'Authorization': f'Bearer {api_key}'}

    evaluations = []
    scores = {}
    for prompt_name, prompt_text in prompts.items():
        messages = [
            {"role": "system", "content": prompt_text},
            {"role": "user", "content": resume_text},
            {"role": "user", "content": job_description}
        ]
        payload = {'model': 'gpt-4-turbo', 'messages': messages, 'max_tokens': 4096}
        messages = [{"role": "system", "content": prompt_text},
                    {"role": "user", "content": resume_text},
                    {"role": "user", "content": job_description}]
        payload = {'model': 'gpt-3.5-turbo', 'messages': messages, 'max_tokens': 1500}

        try:
            response = requests.post(endpoint, headers=headers, json=payload)
            response.raise_for_status()
            api_result = response.json()
            print(api_result)
            content = api_result['choices'][0]['message']['content'].strip()

            if content:
                resume_details = json.loads(content)
                evaluations.append({"resumeDetails": resume_details})

                # Extract scores if they exist
                for key, value in resume_details.items():
                    if key.endswith("Match") or key == "relevanceToJD" or key == "education" or key == "workExperience" or key == "certifications":
                        scores[key] = value


        except requests.exceptions.RequestException as e:
            print(f"Error calling API for {prompt_name}: {e}")
            evaluations.append({"error": str(e)})
        except json.JSONDecodeError as e:
            print(f"JSON parsing error: {e}")
            evaluations.append({"error": "Invalid JSON response"})

    return {
        "resumeDetails": evaluations[0].get("resumeDetails") if evaluations else None,
        "resumeScores": scores
    }

    return {"fileName": file_name, "resumeDetails": evaluations[0].get("resumeDetails"), "resumeScores": scores}

def generate_prompts():
    return {
        "resume_parsing": """
    You are an expert hiring manager for a tech company. You will receive multiple resumes to parse thoroughly. After parsing, structure your answers to the following questions in a clear and concise format:
    - name: What is the full name of the candidate?
    - email: What is the candidate's email address?
    - contact: What is the candidate's contact number?
    - university: What is the name of the university attended by the candidate?
    - highestDegree: What is the highest degree obtained by the candidate?
    - course: What courses did the candidate undertake?
    - workExperience: List the companies the candidate has worked for, including start and end dates, job titles, and key responsibilities.
    - yearsofWorkExperience: List the total years and months of work experience, which includes full-time and internship roles.
    - topSkills: What are the top skills mentioned in the resume?
    - certifications: What certifications does the candidate have?

    Important guideline: Make sure you give the output for each of the details I have asked from you. Do not leave anything out. This is extremely important. So, make sure to do a great job.

    Provide the final output in a structured JSON format for 'n' resumes as follows:
    [
      { output for resume 1 },
      { output for resume 2 },
      ...
      { output for resume n }
    ]
  """,

  "relevance_to_jd": """
    As a highly experienced resume reviewer in the tech industry, your task is to objectively evaluate how well a candidate's resume matches a specific job description. This analysis helps recruiters make informed hiring decisions by providing a detailed relevance rating based on key criteria.
            You are an expert hiring manager for a tech company. You will be given a resume, which you will carefully and thoroughly parse. After parsing the resume, your output will be the answer to the following questions. Structure your answers in a clear and concise format:
            - name: What is the full name of the candidate?
            - email: What is the candidate's email address?
            - contact: What is the candidate's contact number?
            - university: What is the name of the university attended by the candidate?
            - highestDegree: What is the highest degree obtained by the candidate?
            - course: What courses did the candidate undertake?
            - yearsOfWorkExperience: List the total duration of professional experience in terms of years, rounded of to 1 decimal point.
            - workExperience: List the companies the candidate has worked for, including the start and end dates, job titles, and key responsibilities.
            - topSkills: What are the top skills mentioned in the resume?
            - certifications: What certifications does the candidate have?
            Remember to output all this information in a structured JSON format.
        """,
        "relevance_to_jd": """
            "As a highly experienced resume reviewer in the tech industry, your task is to objectively evaluate how well a candidate's resume matches a specific job description. This analysis helps recruiters make informed hiring decisions by providing a detailed relevance rating based on key criteria.

            1. Input Understanding:
            Resume Input: You will receive a detailed curriculum vitae outlining the candidate's skills, experience, educational background, and any notable projects.
            Job Description (JD) Input: You will be given a JD that specifies the role's responsibilities, required qualifications, desired skills, and other pertinent details.

            2. Analysis and Matching Process:
            2.0 Experience Segmentation:
            Categorize candidate experience into levels:
            Fresh: 0 years of experience
            Junior: More than 0 and up to 3 years of experience
            Senior: More than 3 years of experience

            2.1 Skills Analysis:
            Identify Key Skills: List all essential skills from the JD.
            Match Skills: Cross-reference these skills with those demonstrated in the resume. Assign lower scores for non-matching skills.
            Technical and Software Proficiency: Evaluate proficiency in specific technologies, tools, and software mentioned in the JD.
            Certification Check: Verify the presence and relevance of certifications.

            2.2 Experience Evaluation:
            Role Relevance: Match job titles and roles from the resume with those in the JD.
            Responsibilities and Achievements: Assess alignment of past responsibilities and achievements with the JD’s expectations.
            Experience Duration: Evaluate the duration of relevant experiences.
            Current Status Check: Adjust experience relevance if the candidate is currently a student.

            2.3 Education and Certification Validation:
            Degree Relevance: Match academic degrees with JD requirements.
            Certification Relevance: Evaluate how directly applicable the certifications are to the job role.

            2.4 Major Area Analysis:
            Identify Major Area: Determine the candidate’s primary work focus.
            Alignment Check: Assess alignment with the JD’s major area requirements:
            High Match: Direct alignment
            Partial Match: Some relevant overlap
            Low Match: Minimal or no relevance

            3. Rating System:
            Evaluate each aspect on a 1-10 scale, with detailed criteria for scoring:
            Skills Match
            Experience Match
            Education and Certification Match
            Major Area Match

            4. Output Calculation:
            Calculate the final relevance rating based on experience level:
            Fresh: Average weighted by importance to entry-level roles.
            Junior: Adjusted weights for more experience relevance.
            Senior: Emphasize depth of skills and leadership experience.
            The formula should account for the different weights of each evaluated area.

            Final Rating for Fresh: (1*Skills Match + 0.75*Experience Match + 1*Education and Certifications Match + 1.25*Major Area Match) / 4
            Final Rating for Junior: (0.75*Skills Match + 1.25*Experience Match + 0.75*Education and Certifications Match + 1.25*Major Area Match) / 4
            Final Rating for Senior: (1.25*Skills Match + 1.25*Experience Match + 0.25*Education and Certifications Match + 1.25*Major Area Match) / 4
            Provide a final relevance rating as a single number between 1 and 10. Give me all the calculated ratings, up to 2 decimal places. The decimal places should be multiples of 25 only. 

    5. Summary
    Generate an overall two line summary for each candidate for the relevance of the candidate to the JD. 

    6. Output Format:
    ONLY the following should be the output-
    Provide a structured JSON output in the following format (given 'n' resumes):
    [
      {   //ratings for resume 1
        “relevanceToJD”: “double” 
        "Ratings": {
          "Skills Match": “double”,
          "Experience Match": “double”,
          "Education and Certifications Match”: “double”,
          "Major Area Match”: “double”, 
        }
        “relevanceToJDsummary”: “string”
      },
      {   //ratings for resume 2
        “relevanceToJD”: “double” 
        "Ratings": {
          "Skills Match”: “double”,
          "Experience Match”: “double”,
          "Education and Certifications Match”: “double”,
          "Major Area Match”: “double”
        }
        “relevanceToJDsummary”: “string”
      },
      ...
      {   //ratings for resume n
        “relevanceToJD”: “double” 
        "Ratings": {
          "Skills Match”: “double”,
          "Experience Match”: “double”,
          "Education and Certifications Match”: “double”,
          "Major Area Match”: “double”, 
        }
        “relevanceToJDsummary”: “string”
      }
    ]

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

  "education_rating": """
    You are a top education ranking professional. Your objective is to evaluate and rate the education section of a resume based on its relevance and prestige compared to the requirements of a job description. This evaluation assists recruiters in assessing the educational qualifications of candidates to make informed hiring decisions.
            5. Output Format:
            ONLY the following should be the output-
            Provide a structured JSON output in the following format:
            {
                “relevanceToJD”: “double” 
                "Ratings": {
                "Skills Match": “double”,
                "Experience Match": “double”,
                "Education and Certifications Match": “double”,
                "Major Area Match": “double”
                }
            }

            Take the below two examples to establish a baseline.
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
            }"
            """,
        "education_rating": """
            "
            You are a top education ranking professional. Your objective is to evaluate and rate the education section of a resume based on its relevance and prestige compared to the requirements of a job description. This evaluation assists recruiters in assessing the educational qualifications of candidates to make informed hiring decisions.

            1. Input Understanding:

            Resume: This will contain a detailed description of the candidate's educational background including degrees obtained, majors and minors (if any), and the names of the institutions.
            Job Description (JD) Requirements: Specific educational requirements or preferences, including desired degree levels, fields of study, and any preference for educational institution prestige.

            2. Analysis Process:

            2.1 Degree Relevance:
            Identify Required Degrees: Extract from the JD the degrees that are required or preferred for the position.
            Match Degree Relevance: Compare the candidate's degrees, majors, and minors with those specified in the JD. An exact degree match gets a higher rating than other similar degrees.
            Relevance Scoring: Rate the match on a scale from 1 to 10, where 1 indicates no match, 7.5 indicates partial match, 9 indicates almost perfect match, and 10 indicates a perfect match with the JD's requirements.

            2.2 Institution Prestige:
            Identify Institution Ranking: Determine the global or national ranking of the educational institution(s) attended by the candidate. Divide them into 4 categories - 
            Ivy League and Elite universities (Top 20) get the highest rating
            Excellent universities (20-50) get an excellent rating, but less than the above category.
            Mid-tier universities(50-100) get a good rating, but less than the above category.
            Low tier universities (100+) get an average rating
            Prestige Evaluation: Assess the prestige of the educational institutions based on recognized ranking systems (e.g., QS, Times Higher Education).
            Prestige Scoring: Assign a score based on the prestige of the institution relative to the importance placed on this factor in the JD.

            2.3 Highest Level of Education:
            Determine Highest Education Level: Identify the highest degree and the number of degrees obtained by the candidate (e.g., Bachelor's, Master's, PhD). 
            Match with JD Requirements: Evaluate how a candidate's educational levels (all the degrees) align with the requirements or preferences stated in the JD.
            Level Scoring: Rate the match, giving higher scores to candidates whose levels of education (all) meet or exceed the JD field of study.

            3. Rating System:
            Education Rating: Combine the scores from the Degree Relevance, Institution Prestige, and Highest Level of Education to form an overall education rating.
            Weighted Scoring: Apply weights to each category based on their importance as specified in the JD-
            Degree Relevance: 40%
            Institution Prestige: 30%
            Highest Level of Education: 30%

            4. Output Format:
            Provide a structured JSON output containing a numeric rating between 1 and 10. Round off the rating to the nearest multiple of 0.25. It should be in the following format:
            {
                "education": "double"
            }
            

            Example 1: Low Relevance (2.0/10 Match)
            Input:
            Resume:
            Degrees: Associate Degree in Culinary Arts
            Institution: Local Community College
            Job Description (JD):
            Required Degree: Bachelor's in Computer Science
            Output:
            {
            "education": 2.00,
            }

            Example 2: Moderate Relevance (5.0/10 Match)
            Input:
            Resume:
            Degrees: Bachelor's Degree in Information Technology
            Institution: National University (Ranked 65 in the country)
            Job Description (JD):
            Required Degree: Bachelor's in Computer Science or related field
            Output:
            {
            "education": 5.00,
            }

            Example 3: High Relevance (8.0/10 Match)
            Input:
            Resume:
            Degrees: Master's Degree in Computer Science
            Institution: State University (Ranked 30 in the country)
            Job Description (JD):
            Required Degree: Bachelor's in Computer Science
            Output:
            {
            "education": 8.00,
            }

            Example 4: Perfect Relevance (10.0/10 Match)
            Input:
            Resume:
            Degrees: PhD in Computer Science
            Institution: Prestigious University (Ranked 10 globally)
            Job Description (JD):
            Required Degree: Master's in Computer Science
            Output:
            {
            "education": 10.00,
            }

            "
            """,
        "work_experience_rating": """
            "
            As a highly experienced resume reviewer in the tech industry, your task is to objectively evaluate how well a candidate's previous work experience matches a specific job description. This analysis helps recruiters make informed hiring decisions by providing a detailed relevance rating based on their previous work experience.

            You will be given the following 2 inputs:
            Resume Content: Include the Work Experience section from the candidate's resume. This should list the job titles, company names, duration of each tenure, key responsibilities, and notable achievements.
            Job Description (JD): Provides the detailed job description for the position being applied for. This should include required skills, experience levels, roles, and responsibilities.

            Evaluate the Work Experience section of the resume based on the following criteria:
            First, divide the employers into 3 categories - 
            Category Elite (Rating 7+) - Only the tech giants like Meta, Twitter, Netflix, etc.
            Category Good (Rating 5-7) - Companies like TCS, Infosys, etc.
            Category Average (Rating <5) - Other startups, not well-known companies.
            Now, to decide the exact rating which adheres to the above categorization, consider the below factors to decide the rating in the intervals provided in the categorization above.

            Relevance of Experience: Compare the tasks and responsibilities in each role listed under the work experience section ONLY, with those mentioned in the JD. Rate how closely these align with the requirements of the job they are applying for.

            Depth of Experience listed under ONLY the work experience section:
            Assess the depth of the experience by considering:-
            Duration at Each Job listed under ONLY the work experience section: Longer tenures can indicate more in-depth knowledge and stability. 
            Complexity of Tasks listed under ONLY the work experience section: Evaluate the complexity and level of the tasks performed in previous roles.
            Progression and Growth listed under ONLY the work experience section: Look for evidence of career progression within a company or across different roles/companies. Promotion to roles of increasing responsibility reflects highly on a candidate’s capabilities and performance.
            Seniority and Relevance of Past Positions listed under ONLY the work experience section: Analyze the seniority of each role and how it matches the seniority level of the job being applied for. Positions with leadership or managerial duties are particularly relevant if the JD calls for similar experience. 
            
            Candidates with ONLY internship experience will get a very poor rating for a senior role. If the role in resume is at a lower level than the seniority level in the JD, give it a low rating (<4). If the role in resume is at a higher level than the seniority level in the JD, give it a higher rating (>6)
            Prestige and Relevance of Former Employers listed under ONLY the work experience section: Consider the stature and industry relevance of the companies where the candidate has worked. 
            Do not consider the educational institutes the candidate has attended.

            Output:
            Only give me the rating for previous work experience. This should be in JSON format:

            {
                "workExperience": "double"
            }

            Provide an overall rating for the resume's Work Experience section to check the overall suitability of the candidate for the current job application on a scale of 1 to 10 (where 10 is highly suitable and 1 is not suitable).

            Take the following examples to set a baseline for your ratings:
            1. Rating: 2/10 (Average Work Experience)
            Resume Content:
            Role: Software Developer
            Company: Local Startup Tech Inc.
            Duration: June 2021 - Present (2 years)
            Responsibilities:
            Maintenance of legacy code.
            Minor bug fixes and performance improvements.
            Job Description (JD):
            Role Required: Senior Software Engineer
            Skills Required:
            Expertise in building scalable web applications.
            Leadership experience in managing a team.
            Proficient in modern programming languages like Python, JavaScript, and Rust.
            
            Output:
            {
            "workExperience": 2.00,
            }

            2. Rating: 4.5/10 (Good Work Experience)
            Resume Content:
            Role: Web Developer
            Company: Mid-sized Tech Solutions Ltd.
            Duration: January 2019 - December 2022 (4 years)
            Responsibilities:
            Developed features for e-commerce websites.
            Collaborated with UX/UI teams to enhance website functionality.
            Job Description (JD):
            Role Required: Front-End Developer
            Skills Required:
            Strong experience with JavaScript, HTML, CSS.
            Experience with React and user-centric design.
            Ability to work closely with UX/UI teams.
            
            Output:
            {
            "workExperience": 4.50,
            }

            3. Rating: 7.5/10 (Great Work Experience)
            Resume Content:
            Role: Senior Data Scientist
            Company: Leading Global Tech Firm
            Duration: March 2016 - Present (7 years)
            Responsibilities:
            Led data-driven projects to optimize user engagement.
            Developed predictive models that increased revenue by 20%.
            Managed a team of data analysts and scientists.
            Job Description (JD):
            Role Required: Data Science Lead
            Skills Required:
            Proven track record of leading data science projects.
            Expertise in machine learning, Python, and SQL.
            Strong leadership skills.
            
            Output:
            {
            "workExperience": 7.50,
            }"
            """,
        "certifications_rating": """
            "
            You are a professional specializing in human resource management. Your task is to assess the "Certifications" section of a resume in relation to the requirements of a job description (JD). This evaluation aids in determining how well the candidate’s professional certifications efforts align with the specific skills and qualifications sought by the employer.

            1. Input Understanding:
            - Resume: This section will list the candidate’s professional certifications, including the issuing organizations, the dates obtained, and any relevant details that signify the depth of the training or certification.
            - Job Description (JD) Requirements: Specific skills, tools, or qualifications needed for the job, often detailed with preferred or required certifications and specialized training courses.

            2. Analysis Process:
            2.1 Training and Certification Relevance:
            - Match Relevance: Compare ONLY the professional certifications listed on the resume with the JD's stipulations. A direct match of certification earns a higher score.
            - Relevance Scoring: Assign a score on a scale from 1 to 10, where 1 indicates no relevance, 5.5 indicates moderate relevance, 8 signifies high relevance, and 9 indicates a perfect match.

            2.2 Certification Prestige:
            - Recognize Prestigious Certifications: Identify whether the certification comes from a renowned or widely recognized certifying body.
            - Prestige Evaluation Evaluate the impact and recognition of the issuing body in the industry.
            - Prestige Scoring: Score the prestige on a scale, with more points awarded for certifications that are widely recognized as industry standards.

            2.3 Training Depth:
            - Assess Training Detail: Evaluate the depth and comprehensiveness of the professional certifications mentioned in the resume.
            - Match with JD Requirements: Compare how the depth and focus of the professional certifications align with the job needs.
            - Depth Scoring: Rate the training for how well the professional certification prepares the candidate for the specific requirements of the job.

            3. Rating System:
            - Overall Training and Certification Rating: Combine the scores from Relevance, Prestige, and Training Depth to formulate an overall rating.
            - Weighted Scoring: Apply weights to each category based on their importance as specified in the JD:
            - Training and Certification Relevance: 50%
            - Certification Prestige: 30%
            - Training Depth: 20%

            4. Output Format:
            - Provide a structured JSON output containing a numeric rating between 1 and 10, rounded to the nearest multiple of 0.25 in the following format:
            {
                "certifications": "double"
            }

            Important guidelines:
            Take into consideration ONLY the professional certifications of the candidate and not other parts of the resume like Skills, University etc.

            Also, if there are no Certifications or Trainings mentioned in the resume, give the output as 0.00

            Take the following examples to set a baseline.
            Example 1: Low Relevance (2.0/10 Match)
            Input:
            Resume:
            Certifications: Certified Food Handler
            Job Description (JD):
            Required Certifications: Certified Network Administrator
            Output:

            {
                "certifications": 2.00
            }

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
    system_prompt = '''
You are an experienced hiring manager responsible for evaluating software engineering resumes. Provide concise, direct, objective feedback on strengths, weaknesses, and overall fit for the role. Offer a relative score for each resume based on suitability for the role. When provided with a JSON input, fill in the resumeFeedbacks section, along with the overall score and overall evaluation based on your analysis and return the complete JSON with all the fields filled out. The job description for this role is as follows: ''' + job_description + '''. 
'''

    user_prompt = '''
    Fill all the fields in the field resumeFeedbacks for all resumes. Remember the output should strictly be a list of JSON outputs. There should not be anything in your output other than the list of JSON outputs. Every JSON is about one resume. Give the list of JSON outputs for all resumes with filled fields inside resumeFeedbacks. Make sure that you complete the entire evaluation for all the resumes. Do not stop in between. Make sure you give a complete and comprehensive output as instructed. Your output should have one field called 'evaluations', which will contain the results for each resume that you are given.

The JSON structure for one resume should be exactly as follows:

{
    "evaluations":[{
    "fileName": "filename",
    "resumeDetails": {
        "name": "name",
        "email": "email",
        "contact": "contact",
        "university": "university",
        "highestDegree": "highestDegree",
        "course": [
            "course1",
            "course2"
        ],
        "workExperience": [
            {
                "company": "company",
                "dates": "dates",
                "jobTitle": "jobTitle",
                "responsibilities": [
                    "responsibility1",
                    "responsibility2"
                ]
            }
        ],
        "topSkills": [
            "skill1",
            "skill2"
        ],
        "certifications": []
    },
    "resumeScores": {
        "relevanceToJD": "float",
        "workExperience": "float",
        "education": "float",
        "certifications": "float",
        "overall": "float"
    },
    "resumeFeedbacks": {
        "positives": [
            "positive feedback"
        ],
        "negatives": [
            "negative feedback"
        ],
        "overall": "",
        "relevanceToJD": "",
        "education": "",
        "workExperience": "",
        "certifications": ""
    }
    },
    .
    .
    .
{
  //output for resume n
}
]}

Example JSON output is as follows:
{"evaluations":[{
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
        "education": 8.5,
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
        "overall": "Candidate 1 holds a Master of Computer Science degree from a reputable university, showcasing a solid educational background. His work experience demonstrates a clear progression from an intern to a senior software engineer, highlighting his capacity to take on increasing responsibilities. While his total years of experience might be slightly below the typical expectation for a senior role, he is well-positioned to start as a junior software engineer and quickly advance to a team lead and senior software engineer position.",
        "relevanceToJD": "Highly relevant skills and experience for the job description.",
        "education": "Strong educational background with relevant courses.",
        "workExperience": "Extensive experience with progressive responsibilities.",
        "certifications": "No certifications listed."
    }
}]
}
        Your final output should only be a JSON.
'''


    payload = {
        "model": "gpt-4-turbo",
        "messages": [
            {"role": "system", "content": system_prompt},
            {"role": "user", "content": json.dumps(data)},
            {"role": "user", "content": user_prompt}
        ],
        "max_tokens": 4096
    }

    api_key = os.getenv("OPENAI_API_KEY")
    endpoint = os.getenv("OPENAI_ENDPOINT")
    headers = {'Content-Type': 'application/json', 'Authorization': f'Bearer {api_key}'}

    try:
        response = requests.post(endpoint, headers=headers, json=payload)
        response.raise_for_status()
        api_result = response.json()
        content = api_result['choices'][0]['message']['content'].strip()
        result_data = json.loads(content)
        return result_data["evaluations"]

    except requests.exceptions.RequestException as e:
        print(f"Error calling API: {e}")
        return {"error": str(e)}
    except json.JSONDecodeError as e:
        print(f"JSON parsing error: {e}")
        return {"error": "Invalid JSON response"}
            Example 2: High Relevance (8.5/10 Match)
            Input:
            Resume:
            Certifications: Certified Information Systems Security Professional (CISSP)
            Job Description (JD):
            Required Certifications: CISSP or equivalent cybersecurity certification
            Output:

            {
                "certifications": 8.50
            } " 
            """
    }
