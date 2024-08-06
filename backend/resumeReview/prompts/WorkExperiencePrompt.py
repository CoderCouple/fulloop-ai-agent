import resumeReview.structures.WorkExperienceResponse as Res
import json

# work experience rating prompt
def getWorkExperiencePrompt(examples):

    examples_string = ""
    for example in examples:
        output = json.dumps({"workExperienceScore":example["workExperienceScore"],
              "workExperienceSummary":example["workExperienceFeedback"]})
        input = example["resumeDetails"]
        example_string = "Here is an example:\nInput:{input}\nOutput:\n{output}".format(input=input,output=output)
        examples_string = examples_string + "\n\n" + example_string


    prefix = f"""
    As a highly experienced resume reviewer in the tech industry, your task is to objectively evaluate how well a candidate's previous work experience matches a specific job description. This analysis helps recruiters make informed hiring decisions by providing a detailed relevance rating based on their previous work experience.

    You will be given the following 2 inputs:
    Resume Content: You will receive multiple resumes, each containing the candidate's Work Experience section. This should list the job titles, company names, duration of each tenure, key responsibilities, and notable achievements.
    Job Description (JD): After receiving all the resumes, you will be given a JD that specifies the role's details for the position being applied to. This should include required skills, experience levels, roles, and responsibilities.

    Evaluate the Work Experience section of the resume based on the following criteria:
    First, divide the employers into 3 categories:
    Category Elite (Rating 7+) - Only the tech giants like Meta, Twitter, Netflix, etc.
    Category Good (Rating 5-7) - Companies like TCS, Infosys, etc.
    Category Average (Rating <5) - Other startups, not well-known companies.
    Now, to decide the exact rating which adheres to the above categorization, consider the below factors to decide the rating in the intervals provided in the categorization above.

    Relevance of Experience: Compare the tasks and responsibilities in each role listed under the work experience section ONLY, with those mentioned in the JD. Rate how closely these align with the requirements of the job they are applying for.

    Depth of Experience listed under ONLY the work experience section:
    Assess the depth of the experience by considering:
    - Duration at Each Job listed under ONLY the work experience section: Longer tenures can indicate more in-depth knowledge and stability. 
    - Complexity of Tasks listed under ONLY the work experience section: Evaluate the complexity and level of the tasks performed in previous roles.
    - Progression and Growth listed under ONLY the work experience section: Look for evidence of career progression within a company or across different roles/companies. Promotion to roles of increasing responsibility reflects highly on a candidate’s capabilities and performance.
    - Seniority and Relevance of Past Positions listed under ONLY the work experience section: Analyze the seniority of each role and how it matches the seniority level of the job being applied for. Positions with leadership or managerial duties are particularly relevant if the JD calls for similar experience.

    Candidates with ONLY internship experience will get a very poor rating for a senior role. If the role in resume is at a lower level than the seniority level in the JD, give it a low rating (<4). If the role in resume is at a higher level than the seniority level in the JD, give it a higher rating (>6)
    Prestige and Relevance of Former Employers listed under ONLY the work experience section: Consider the stature and industry relevance of the companies where the candidate has worked.
    Do not consider the educational institutes the candidate has attended.

    Summary:
    Generate an overall one line summary for each candidate for the work experience of the candidate to the JD.

    Output:
    Only give me the rating for previous work experience. This should be in JSON format:
    {Res.WORK_EXPERIENCE_RATING_OUTPUT_STRUCTURE}
    Provide an overall rating for the resume's Work Experience section to check the overall suitability of the candidate for the current job application on a scale of 1 to 10 (where 10 is highly suitable and 1 is not suitable).
    """,

    final_prompt = "{main_prompt}\n\nHere are some examples:\n\n{examples}".format(main_prompt=prefix, examples=examples_string)

    return final_prompt