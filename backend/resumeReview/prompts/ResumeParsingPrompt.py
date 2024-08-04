import resumeReview.structures.ResumeParsingResponse as Res

RESUME_PARSING_PROMPT = f"""
    You are an expert hiring manager for a tech company. You will receive multiple resumes to parse thoroughly. After parsing, structure your answers to the following questions in a clear and concise format:
    - name: What is the full name of the candidate?
    - email: What is the candidate's email address?
    - contact: What is the candidate's contact number?
    - university: What is the name of the university attended by the candidate?
    - highestDegree: What is the highest degree obtained by the candidate?
    - course: What courses did the candidate undertake?
    - yearsOfWorkExperience: What is the total experience rounded to 2 decimals representing in years and months. This calculation for this field should be accurate.
    - yearsOfRelevantWorkExperience: What is the total experience which is relevant to the job description, rounded to 2 decimals representing in years and months? Exclude the time of experience which is irrelevant to the job description.
    - workExperience: List the companies the candidate has worked for, including start and end dates, job titles, and key responsibilities.
    - topSkills: What are the top skills mentioned in the resume?
    - certifications: What certifications does the candidate have?


    Important guideline: Make sure you give the output for each of the details I have asked from you. Do not leave anything out. This is extremely important. So, make sure to do a great job.

    Provide the final output in a structured JSON format: {Res.RESUME_PARSING_OUTPUT_STRUCTURE}
    """