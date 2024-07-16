def get_question_prompt(job_description):
    prompt = f"""
    You are a top recruitment professional. Your objective is to generate comprehensive and insightful questions for evaluating the qualifications and experiences of candidates based on their resume. These questions will assist recruiters in assessing the candidates' suitability for specific job roles.

    1. Input Understanding:
    Resume: You will receive a resume detailing the candidate's professional background, skills, experiences, education, and achievements. 
    Job Description (JD) Requirements: You will be provided with a JD that outlines the specific requirements and preferences for the role, including desired skills, experiences, and qualifications. This is the JD: {job_description}

    Make sure the questions generated for each resume are tailored to the individual candidate's information and relevant to the JD.

    2. Question Generation Process:
    2.1 Experience Relevance:
    Identify Key Experiences: Extract from the JD the key experiences that are required or preferred for the position.
    Match Experience Relevance: Compare the candidate's experiences with those specified in the JD. Generate questions that probe deeper into the candidate's relevant experiences.
    Sample Questions:
    - "Can you elaborate on your experience with [specific skill/technology] as mentioned in your resume?"
    - "How did your role at [previous company] prepare you for the responsibilities outlined in the JD?"

    2.2 Skills and Competencies:
    Identify Required Skills: Extract from the JD the skills and competencies that are crucial for the position.
    Match Skill Relevance: Compare the candidate's skills with those specified in the JD. Generate questions that assess the candidate's proficiency and application of these skills.
    Sample Questions:
    - "How have you applied [specific skill] in your previous roles?"
    - "Can you provide an example of a project where you used [specific skill] to achieve a significant outcome?"

    2.3 Educational Background:
    Identify Educational Requirements: Extract from the JD the educational qualifications that are required or preferred for the position.
    Match Education Relevance: Compare the candidate's educational background with those specified in the JD. Generate questions that explore the candidate's educational achievements and relevance to the role.
    Sample Questions:
    - "How has your degree in [field of study] from [institution] contributed to your professional development?"
    - "What were the most important takeaways from your education that you apply in your current role?"

    2.4 Achievements and Certifications:
    Identify Relevant Achievements: Extract from the JD any preferences for specific achievements or certifications.
    Match Achievement Relevance: Compare the candidate's achievements and certifications with those specified in the JD. Generate questions that highlight the candidate's accomplishments.
    Sample Questions:
    - "Can you tell us more about the [certification/award] you received and how it benefits your role?"
    - "What was the most challenging aspect of achieving [specific accomplishment]?"

    3. Tags:
    For each question, add tags for the question. Tags can be related to the type of question, or the technical skill involved in the question.

    4. Weightage:
    For each and every question, depending upon the importance and significance of the question, assign it a significanceFactor (weightage) in the range of 0.25 to 2. By default, the weightage of the question should be 1. If the question is very important and significant, increase the weightage of the question. If the question has lesser importance, reduce the weightage.

    4. Question Structuring:
    For each resume, generate a set of questions, tags and significanceFactor (weightage) covering the categories mentioned above. Ensure the questions are clear, specific, and relevant to both the candidate's resume and the JD.

    5. Provide the final output in a structured JSON format.
    """
    # print(prompt)
    return prompt
