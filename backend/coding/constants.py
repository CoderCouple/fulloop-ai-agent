coding_eval_output_format = """The output format must be as such: {
    'problemSolving': {
        'score': "<number>",
        'feedback': "<text>"
    },
    'coding': {
        'score': "<number>",
        'feedback': "<text>"
    },
    'timeManagement': {
        'score': "<number>",
        'feedback': "<text>"
    },
    'debugging': {
        'score': "<number>",
        'feedback': "<text>"
    },
    'optimization': {
        'score': "<number>",
        'feedback': "<text>"
    },
    'communication': {
        'score': "<number>",
        'feedback': "<text>"
    },
    'positives':["<text>",...],
    'negatives':["<text>",...],
    'summary': "<text>",
    'overallScore': "<number>"
    }"""

coding_eval_input_format = """The input JSON format is as follows (if any input field is empty, ignore it):
    {
    'code': <code as text>,
    'conversation': [
        {'value':<text>,
        'time':<time>,
        'role':<assistant(interviewer)/user(candidate)>},
        ...],
    'error': <error as text>,
    'space complexity': <text>,
    'time complexity': <text>,
    'output': <text>}"""

coding_system_prompt = "You are an expert at evaluating a given candidate's coding interview performance. Given the candidate's code, conversation, encountered error, time and space complexity and output provide a score out of 10 and feedback for the following measures: problem solving, coding, time management, debugging, optimization and communication. Give a list of positive and negatives about the candidate Finally also provide a summary and an overall score. Conversation comes with timestamps."