from fastapi import FastAPI, HTTPException
import json
from langchain_openai import ChatOpenAI
from langchain_core.prompts import ChatPromptTemplate
from langchain_core.runnables import RunnableSequence
from dotenv import load_dotenv
import os
from evaluation_constants import llm_metrics_prompt1, llm_metrics_output_format1
from schemas import MetricsLLMOut1, AIMetricsRequest
#import asyncio



async def get_metrics(jd):
    load_dotenv()
    #tmplate1 for jd -> list of metrics
    prompt1 = ChatPromptTemplate.from_messages([
            ("system", llm_metrics_prompt1),
            ("system","{output_format}")
        ])
    llm1 = ChatOpenAI(
            model="gpt-4o",
            temperature=0.3,
            max_tokens=None,
            timeout=None,
            max_retries=2,
            api_key=os.getenv('OPENAI_API_KEY')
        ).with_structured_output(MetricsLLMOut1, method="json_mode")
    
    chain1 = prompt1 | llm1
    
    return chain1.invoke({"JD":jd, "output_format":llm_metrics_output_format1})

async def create_response(request:AIMetricsRequest):
    response = {"result":{}}
    response["result"] = await get_metrics(request.jobDescription)

    return response

async def get_ai_metrics(request:AIMetricsRequest):
    try:
        response =  await create_response(request)
        response["statusCode"] = 200
        return json.loads(json.dumps(response))
    except HTTPException as e:
        raise e
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

#obj = AIMetricsRequest(**{"jobDescription": "At eBay, we're more than a global ecommerce leader. We're changing the way the world shops and sells. Our platform empowers millions of buyers and sellers in more than 190 markets around the world. We're committed to pushing boundaries and leaving our mark as we reinvent the future of ecommerce for enthusiasts.\n\nOur customers are our compass, authenticity thrives, bold ideas are welcome, and everyone can bring their unique selves to work every day. We're in this together, sustaining the future of our customers, our company, and our planet.\n\nJoin a team of passionate thinkers, innovators, and dreamers and help us connect people and build communities to create economic opportunity for all.\n\nAbout The Team And The Role\n\nWe are about to launch a brand-new engineering hub in Germany. Several new engineering teams within the area of payments will be created from scratch in our Dreilinden office close to Berlin. We are looking for a Software Engineer - Android (d/f/m) who will be part of one of these new teams and who can help us build exciting products for our financial services at eBay. You will be working on new experiences for millions of customers, such as supporting our sellers in understanding finances better and enabling seamless business operations by developing new features for the eBay Android application. You will report to a Manager of engineering, as well as work closely with the wider engineering team of the new engineering hub.\n\nIt's a unique opportunity to be part of a new team based on a collaborative, transparent and highly technical team culture.\n\nWhat You Will Accomplish\n\nUnderstand requirements of new products and translate these requirements into a scalable software architecture. Implement features for the eBay Android app. Assure delivery of high-quality software by setting up robust CI/CD pipelines, designing and writing tests, contributing to code reviews and code debugging, and by writing documentation. Own features from design phase to coding, testing, deployment and support. Become a domain expert of the highly complex ecosystem of payments within eBay.\n\nWhat You Will Bring\n\nBachelor's Degree in Computer Science or similar technical degree, with 2 years of experience designing and developing Android applications. Broad knowledge of design patterns and technologies used in designing Android applications. Proficiency and hands-on experiences in Android development using Java and Kotlin. Working knowledge of tools such as Jira, Git, Android Studio, debugging and profiling is required. Experience integrating with web services using HTTP / JSON / OpenAPI / TCP/IP, as well as knowledge about databases. eBay requires employees to be present in the Dreilinden office three days per week on average.\n\nPlease see the Talent Privacy Notice for information regarding how eBay handles your personal data collected when you use the eBay Careers website or apply for a job with eBay. eBay is an equal opportunity employer. All qualified applicants will receive consideration for employment without regard to race, color, religion, national origin, sex, sexual orientation, gender identity, veteran status, and disability, or other legally protected status. If you have a need that requires accommodation, please contact us at talent@ebay.com. We will make every effort to respond to your request for accommodation as soon as possible. View our accessibility statement to learn more about eBay's commitment to ensuring digital accessibility for people with disabilities.\n\nJobs posted with location as \"Remote - United States (Excludes: HI, NM)\" excludes residents of Hawaii and New Mexico.\n\nThis website uses cookies to enhance your experience. By continuing to browse the site, you agree to our use of cookies. Visit our Privacy Center for more information."})
#asyncio.run(get_ai_metrics(obj))