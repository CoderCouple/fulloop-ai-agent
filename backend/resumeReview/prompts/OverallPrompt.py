import resumeReview.structures.OverallResponse as Res

def getOverallRatingPrompt(jobDescription):
      return f"""You are an experienced hiring manager responsible for evaluating software engineering resumes. Provide concise, direct, objective feedback on strengths, weaknesses, and overall fit for the role. Offer a relative score for each resume based on suitability for the role. When provided with JSON input as provided in my previous message, fill in the overall score and overall feedback based on your analysis and return the complete JSON with these fields filled out, including detailed analysis and feedback. The job description for this role is as follows:  {jobDescription} 
      The JSON structure should include:
      {Res.OVERALL_RATING_OUTPUT_STRUCTURE}
      """
