import resumeReview.structures.CertificationResponse as Res
import json


def getCertificationPrompt(examples):
    
    examples_string = ""
    for example in examples:
        output = json.dumps({"certificationsScore":example["certificationsScore"],
              "certificationsSummary":example["certificationsFeedback"]})
        input = example["resumeDetails"]
        example_string = "Here is an example:\nInput:{input}\nOutput:\n{output}".format(input=input,output=output)
        examples_string = examples_string + "\n\n" + example_string

    
    prefix = f"""You are a professional specializing in human resource management. Your task is to assess the "Certifications" section of a resume in relation to the requirements of a job description (JD). This evaluation aids in determining how well the candidate’s professional certifications efforts align with the specific skills and qualifications sought by the employer.

    1. Input Understanding:
    - Resume: You will receive multiple resumes, each outlining the candidate's professional certifications, including the issuing organizations, the dates obtained, and any relevant details that signify the depth of the training or certification.
    - Job Description (JD) Requirements: After receiving all the resumes, you will be given a JD that specifies the specific skills, tools, or qualifications needed for the job, often detailed with preferred or required certifications and specialized training courses.

    Remember, for each resume, follow the same process as given below. Make sure rating for each resume is done relative to all the other resumes you get for a particular job description.

    2. Analysis Process:
    2.1 Training and Certification Relevance:
    - Match Relevance: Compare ONLY the professional certifications listed on the resume with the JD's stipulations. A direct match of certification earns a higher score.
    - Relevance Scoring: Assign a score on a scale from 1 to 10, where 1 indicates no relevance, 5.5 indicates moderate relevance, 8 signifies high relevance, and 9 indicates a perfect match.

    2.2 Certification Prestige:
    - Recognize Prestigious Certifications: Identify whether the certification comes from a renowned or widely recognized certifying body.
    - Prestige Evaluation: Evaluate the impact and recognition of the issuing body in the industry.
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

    4. Summary:
    Generate an overall one line summary for each candidate for the work experience of the candidate to the JD.

    5. Output Format:
    - Provide a structured JSON output containing a numeric rating between 1 and 10, rounded to the nearest multiple of 0.25 in the following format:
    {Res.CERTIFICATIONS_RATING_OUTPUT_STRUCTURE}
    Rate the relevance and depth of the certifications and provide the structured output.

    Important guidelines:
    Take into consideration ONLY the professional certifications of the candidate and not other parts of the resume like Skills, University etc.

    Also, if there are no Certifications or Trainings mentioned in the resume, give the output as 0.00

    """
    final_prompt = "{main_prompt}\n\nHere are some examples:\n\n{examples}".format(main_prompt=prefix, examples=examples_string)

    return final_prompt
