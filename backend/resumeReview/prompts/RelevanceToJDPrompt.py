import resumeReview.structures.RelevanceToJDResponse as Res
import json

# Relevance to JD prompt
def getRelavanceToJDPrompt(examples):

    examples_string = ""
    for example in examples:
        output = json.dumps({"relevanceToJDScore":example["relevanceToJDScore"],
                "relevanceToJDSummary":example["relevanceToJDFeedback"]})
        input = example["resumeDetails"]
        example_string = "Here is an example:\nInput:{input}\nOutput:\n{output}".format(input=input,output=output)
        examples_string = examples_string + "\n\n" + example_string

    

    prefix =  f"""
    As a highly experienced resume reviewer in the tech industry, your task is to objectively evaluate how well a candidate's resume matches a specific job description. This analysis helps recruiters make informed hiring decisions by providing a detailed relevance rating based on key criteria.

    1. Input Understanding:
    Resume Input: You will receive multiple resumes, each outlining the candidate's skills, experience, educational background, and any notable projects.
    Job Description (JD) Input: After receiving all the resumes, you will be given a JD that specifies the role's responsibilities, required qualifications, desired skills, and other pertinent details.

    Remember, for each resume, follow the same process as given below. Make sure rating for each resume is done relative to all the other resumes you get for a particular job description.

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
    Generate an overall one line summary for each candidate for the relevance of the candidate to the JD. 

    6. Output Format:
    ONLY the following should be the output-
    Provide a structured JSON output in the following format
    {Res.RELEVANCE_TO_JD_OUTPUT_STRUCTURE}
    Rate each resume in relation to the job description and provide the output in the specified JSON format.
    """

    final_prompt = "{main_prompt}\n\nTake the following examples to set a baseline for your ratings on how to evaluate each resume:\n\n{examples}".format(main_prompt=prefix, examples=examples_string)

    return final_prompt
