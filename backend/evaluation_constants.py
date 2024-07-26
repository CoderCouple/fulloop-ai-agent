
prescreen_eval_input_format = """The input JSON format is as follows:
{
    "interview": [
        {
            "question": <text>, "answer": <text>
        },
        {
            "question": <text>, "answer": <text>
        },
        ...
    ],
    "jobDescription": <text>,
    "primarySkill": <text>,
    "resumeDetails": {
        "university": <text>,
        "highestDegree": <text>,
        "course":[
            <text>,
            <text>,
            <text>,
            <text>
        ],
        "yearsOfWorkExperience": <number>,
        "workExperience":[
            {
                "company": <text>,
                "location": <text>,
                "dates": <text>,
                "jobTitle": <text>,
                "responsibilities":[
                    "<text>",
                    "<text>",
                    ...
                ]
            },
            ...
        ],
        "topSkills":[
            <text>,
            <text>,
            ...
        ],
        "certifications":[
            <text>,
            <text>,
            ...
        ]
    }

}"""

prescreen_eval_input_format2 = """The input JSON format is as follows:
{
    "interview": [
        {
            "significanceFactor": <double>,
		   "questionId": "<text>",
		   "question": "<text>",
		   "answer": "<text>",
		   "followUps": [
			{"question": "<text>", "answer": "<text>"},
			...
		   ]
        },
        ...
    ],
    "jobDescription": <text>,
    "primarySkill": <text>,
    "resumeDetails": {
        "university": <text>,
        "highestDegree": <text>,
        "course":[
            <text>,
            <text>,
            <text>,
            <text>
        ],
        "yearsOfWorkExperience": <number>,
        "workExperience":[
            {
                "company": <text>,
                "location": <text>,
                "dates": <text>,
                "jobTitle": <text>,
                "responsibilities":[
                    "<text>",
                    "<text>",
                    ...
                ]
            },
            ...
        ],
        "topSkills":[
            <text>,
            <text>,
            ...
        ],
        "certifications":[
            <text>,
            <text>,
            ...
        ]
    }

}"""


prescreen_system_prompt = """You are an expert at evaluating pre-screening interviews to filter candidates who have applied
 to a job. In a pre-screening interview, the
 candidate has been asked questions regarding his resume to determine how valid the information in it is. Also, the candidate
 has been asked questions relating to the job description to gauge their fitness for the job. Given the job description,
 interview questions, the candidate's answers and the candidate's reusme details provide a score out of 10 and feedback
 for the following measures: subject matter expertise, primary skill level, resume authenticity, communication and
 concept clarity. Give a score to every question. Resume details include university, highest earned degree, work experience, top skills and certifications.
 The 'interview' field contains a list of question/answer information which includes a significance factor. This is a number that 
 describes the relative importance of a question 1 being the standard. If it is 2, that question is twice as important in the
 interview. This field also includes a question ID, a main question and main answer and a list of follow up question/answers.
 Match your per question scores with their respective question IDs. Also provide a list of positives and negatives of the
 candidate and a summary. Finally, provide an overall score."""



prescreen_eval_output_format = """The output JSON format is as follows. Strictly adhere to this:
{
    "evaluation": {
        "subjectMatterExpertise": {
            "score": <number>,
            "feedback": <text>
        },
        "primarySkillLevel": {
            "score": <number>,
            "feedback": <text>
        },
        "resumeAuthenticity": {
            "score": <number>,
            "feedback": <text>
        },
        "communication": {
            "score": <number>,
            "feedback": <text>
        },
        "conceptClarity": {
            "score": <number>,
            "feedback": <text>
        }
    },
    "positives": [<text>, <text>, ...],
    "negatives": [<text>, <text>, ...],
    "summary": <text>,
    "overallScore": <number>
}"""

prescreen_eval_output_format2 = """The output JSON format is as follows. Strictly adhere to this:
{
    "questionWiseScores": [
		{
			"questionId": <number>,
			"score": <double>
		},
		...
	],
    "subjectMatterExpertise": {
        "score": <number>,
        "feedback": <text>
    },
    "primarySkillLevel": {
        "score": <number>,
        "feedback": <text>
    },
    "resumeAuthenticity": {
        "score": <number>,
        "feedback": <text>
    },
    "communication": {
        "score": <number>,
        "feedback": <text>
    },
    "conceptClarity": {
        "score": <number>,
        "feedback": <text>
    },
    "positives": [<text>, <text>, ...],
    "negatives": [<text>, <text>, ...],
    "summary": <text>,
    "overallScore": <number>
}"""


prescreen_example = """{
    "interview": [
        {
            "question": "How have you utilized version control systems in your previous positions?", "answer": "git mercurial systems like grader"
        },
        {
            "question": "Can you provide specific examples of how you have used version control systems like Git or Mercurial in your previous projects?", "answer": "I have used vversion conntrols in my web application projects"
        },
        {
            "question": "Explain what are Intents? What are the main types of intents?", "answer": "there are two types of intents explicit and implicit explicit intents are used to basically navigate to a specific page in an app and then you could send data in key value pairs implicit intents are could be handled by any app in the play in the mobile phone basically like when you're trying to send a message or share a photo any app which is eligible to handle such an intent would pop up and you could use any of this app as a user to share or send office energy"
        },
        {
            "question": "Can you detail the design and implementation of the client-server data syncing framework you spearheaded? What were the main benefits of this framework?", "answer": "I spearheaded the development of a Delta Force framework which would basically send the data between the local client and the server"
        },
        {
            "question": "Explain your role in the largest project you have worked on.", "answer": "I was designing developing and testing the frame whole project as well as coordinating with the backend and several other cross functional teams to basically complete the implementation and the design inversions. it was quite challenging."
        }
    ],
    "jobDescription": "At eBay, we're more than a global ecommerce leader. We're changing the way the world shops and sells. Our platform empowers millions of buyers and sellers in more than 190 markets around the world. We are committed to pushing boundaries and leaving our mark as we reinvent the future of ecommerce for enthusiasts.

Our customers are our compass, authenticity thrives, bold ideas are welcome, and everyone can bring their unique selves to work every day. We're in this together, sustaining the future of our customers, our company, and our planet.

Join a team of passionate thinkers, innovators, and dreamers and help us connect people and build communities to create economic opportunity for all.



About The Team And The Role



We are about to launch a brand-new engineering hub in Germany. Several new engineering teams within the area of payments will be created from scratch in our Dreilinden office close to Berlin. We are looking for a Software Engineer - Android (d/f/m) who will be part of one of these new teams and who can help us build exciting products for our financial services at eBay. You will be working on new experiences for millions of customers, such as supporting our sellers in understanding finances better and enabling seamless business operations by developing new features for the eBay Android application. You will report to a Manager of engineering, as well as work closely with the wider engineering team of the new engineering hub.

It's a unique opportunity to be part of a new team based on a collaborative, transparent and highly technical team culture.



What You Will Accomplish



Understand requirements of new products and translate these requirements into a scalable software architecture.
Implement features for the eBay Android app.
Assure delivery of high-quality software by setting up robust CI/CD pipelines, designing and writing tests, contributing to code reviews and code debugging, and by writing documentation.
Own features from design phase to coding, testing, deployment and support.
Become a domain expert of the highly complex ecosystem of payments within eBay.


What You Will Bring



Bachelor's Degree in Computer Science or similar technical degree, with 2 years of experience designing and developing Android applications.
Broad knowledge of design patterns and technologies used in designing Android applications.
Proficiency and hands-on experiences in Android development using Java and Kotlin.
Working knowledge of tools such as Jira, Git, Android Studio, debugging and profiling is required.
Experience integrating with web services using HTTP / JSON / OpenAPI / TCP/IP, as well as knowledge about databases.
eBay requires employees to be present in the Dreilinden office three days per week on average


Please see the Talent Privacy Notice for information regarding how eBay handles your personal data collected when you use the eBay Careers website or apply for a job with eBay.

eBay is an equal opportunity employer. All qualified applicants will receive consideration for employment without regard to race, color, religion, national origin, sex, sexual orientation, gender identity, veteran status, and disability, or other legally protected status. If you have a need that requires accommodation, please contact us at talent@ebay.com. We will make every effort to respond to your request for accommodation as soon as possible. View our accessibility statement to learn more about eBay's commitment to ensuring digital accessibility for people with disabilities.

Jobs posted with location as "Remote - United States (Excludes: HI, NM)" excludes residents of Hawaii and New Mexico.

This website uses cookies to enhance your experience. By continuing to browse the site, you agree to our use of cookies. Visit our Privacy Center for more information."
}"""

prescreen_example2 ={
    "jobDetails": {
        "jobDescription": "At eBay, we're more than a global ecommerce leader. We're changing the way the world shops and sells. Our platform empowers millions of buyers and sellers in more than 190 markets around the world. We're committed to pushing boundaries and leaving our mark as we reinvent the future of ecommerce for enthusiasts.\n\nOur customers are our compass, authenticity thrives, bold ideas are welcome, and everyone can bring their unique selves to work every day. We're in this together, sustaining the future of our customers, our company, and our planet.\n\nJoin a team of passionate thinkers, innovators, and dreamers and help us connect people and build communities to create economic opportunity for all.\n\nAbout The Team And The Role\n\nWe are about to launch a brand-new engineering hub in Germany. Several new engineering teams within the area of payments will be created from scratch in our Dreilinden office close to Berlin. We are looking for a Software Engineer - Android (d/f/m) who will be part of one of these new teams and who can help us build exciting products for our financial services at eBay. You will be working on new experiences for millions of customers, such as supporting our sellers in understanding finances better and enabling seamless business operations by developing new features for the eBay Android application. You will report to a Manager of engineering, as well as work closely with the wider engineering team of the new engineering hub.\n\nIt's a unique opportunity to be part of a new team based on a collaborative, transparent and highly technical team culture.\n\nWhat You Will Accomplish\n\nUnderstand requirements of new products and translate these requirements into a scalable software architecture. Implement features for the eBay Android app. Assure delivery of high-quality software by setting up robust CI/CD pipelines, designing and writing tests, contributing to code reviews and code debugging, and by writing documentation. Own features from design phase to coding, testing, deployment and support. Become a domain expert of the highly complex ecosystem of payments within eBay.\n\nWhat You Will Bring\n\nBachelor's Degree in Computer Science or similar technical degree, with 2 years of experience designing and developing Android applications. Broad knowledge of design patterns and technologies used in designing Android applications. Proficiency and hands-on experiences in Android development using Java and Kotlin. Working knowledge of tools such as Jira, Git, Android Studio, debugging and profiling is required. Experience integrating with web services using HTTP / JSON / OpenAPI / TCP/IP, as well as knowledge about databases. eBay requires employees to be present in the Dreilinden office three days per week on average.\n\nPlease see the Talent Privacy Notice for information regarding how eBay handles your personal data collected when you use the eBay Careers website or apply for a job with eBay. eBay is an equal opportunity employer. All qualified applicants will receive consideration for employment without regard to race, color, religion, national origin, sex, sexual orientation, gender identity, veteran status, and disability, or other legally protected status. If you have a need that requires accommodation, please contact us at talent@ebay.com. We will make every effort to respond to your request for accommodation as soon as possible. View our accessibility statement to learn more about eBay's commitment to ensuring digital accessibility for people with disabilities.\n\nJobs posted with location as \"Remote - United States (Excludes: HI, NM)\" excludes residents of Hawaii and New Mexico.\n\nThis website uses cookies to enhance your experience. By continuing to browse the site, you agree to our use of cookies. Visit our Privacy Center for more information.",
        "topSkill": "The Top Skill",
        "evalMetrics": ["Java", "Kotlin", "Android", "CI/CD", "WebServices"]
    }, 
    "interviews": [
        {
            "candidateId": "USER_1",
            "resumeDetails":{
                "name":"Animesh Uttekar",
                "email":"animeshuttekar98@gmail.com",
                "contact":"+1 631-974-9665",
                "university":"Stony Brook University",
                "highestDegree":"Masters of Science in Computer Engineering",
                "course":[
                    "Cloud Computing",
                    "Machine Learning",
                    "Network Security",
                    "Computer Vision"
                ],
                "yearsOfWorkExperience":2.0,
                "workExperience":[
                    {
                        "company":"Accenture Solutions Pvt. Ltd.",
                        "location":"Pune, Maharashtra, India",
                        "dates":"Jan 2021 - Jan 2023",
                        "jobTitle":"Application Development Analyst",
                        "responsibilities":[
                            "Designed, developed, and deployed applications in the Pharmaceutical domain",
                            "Enhanced Enterprise Datalake Services platform for optimal user experience",
                            "Built an Automated Abbreviation and Synopsis Generator for efficiency improvement",
                            "Conducted unit testing and regression testing on developed code",
                            "Followed SDLC and agile methodology for project efficiency"
                        ]
                    }
                ],
                "topSkills":[
                    "Python",
                    "Java",
                    "JavaScript",
                    "Cloud Computing",
                    "Machine Learning"
                ],
                "certifications":[
                    
                ]
            },
            "interview": [
                {
                    "significanceFactor": 2.0,
                    "questionId": "1",
                    "question": "How have you utilized version control systems in your previous positions?",
                    "answer": "git mercurial systems like grader",
                    "followUps":[
                        {
                            "question": "Can you provide specific examples of how you have used version control systems like Git or Mercurial in your previous projects?",
                            "answer": "I have used version controls in my web application projects"
                        }
                    ]
                },
                {
                    "significanceFactor": 1.0,
                    "questionId": "2",
                    "question": "Explain what are Intents? What are the main types of intents?",
                    "answer": "there are two types of intents explicit and implicit explicit intents are used to basically navigate to a specific page in an app and then you could send data in key value pairs implicit intents are could be handled by any app in the play in the mobile phone basically like when you're trying to send a message or share a photo any app which is eligible to handle such an intent would pop up and you could use any of this app as a user to share or send office energy",
                    "followUps":[]
                },
                {
                    "significanceFactor": 1.5,
                    "questionId": "3",
                    "question": "Can you detail the design and implementation of the client-server data syncing framework you spearheaded? What were the main benefits of this framework?",
                    "answer": "I spearheaded the development of a Delta Force framework which would basically send the data between the local client and the server",
                    "followUps": []
                },
                {
                    "significanceFactor": 1.0,
                    "questionId": "4",
                    "question": "Explain your role in the largest project you have worked on.",
                    "answer": "I was designing developing and testing the frame whole project as well as coordinating with the backend and several other cross functional teams to basically complete the implementation and the design inversions. it was quite challenging.",
                    "followUps": []
                }
            ]
        }
    ]
}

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



# Configurable Metrics prompts
llm_metrics_generation_prompt = "You are an expert at hiring the best talent. Given a job description give a list of five technologies/skills to evaluate the candidate on. These should be one word each. A technical pre-screening interview of the candidate has been conducted and the question-answers have been recorded. An evaluation will be done on the basis of these. Here is an example- [Java, CI/CD, Android, ...]. Give the output in a simple json format.Here is the job description: {JD}"
llm_metrics_output_format = """The output must be a JSON of the following format: {"metrics":[<text>, <text>, ...]}"""
llm_metrics_evaluation_prompt = "You are an expret at hiring the best talent. Given a list of metrics or measures and an interview evaluate the given candidate's interview on the basis of these measures. Provide a score out of 10 for the candidate's performance on the given measures. Give the answer in a structured JSON format. Here is the list of metrics: {metrics}. Here is the interview: {interview}"

