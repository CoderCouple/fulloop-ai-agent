const jd = `
At eBay, we're more than a global ecommerce leader — we're changing the way the world shops and sells. Our platform empowers millions of buyers and sellers in more than 190 markets around the world. We're committed to pushing boundaries and leaving our mark as we reinvent the future of ecommerce for enthusiasts.

Our customers are our compass, authenticity thrives, bold ideas are welcome, and everyone can bring their unique selves to work — every day. We're in this together, sustaining the future of our customers, our company, and our planet.

Join a team of passionate thinkers, innovators, and dreamers — and help us connect people and build communities to create economic opportunity for all.



About The Team And The Role



We are about to launch a brand-new engineering hub in Germany. Several new engineering teams within the area of payments will be created from scratch in our Dreilinden office close to Berlin. We are looking for a Senior Software Engineer - Android (d/f/m) who will be part of one of these new teams and who can help us build exciting products for our financial services at eBay. You will be working on new experiences for millions of customers, such as supporting our sellers in understanding finances better and enabling seamless business operations. You will lead the development of new features for the eBay Android application by developing system designs, helping to define the technical roadmap, steering the team on all technical aspects, and implementing code. You will report to a Senior Manager of engineering, as well as work closely with the wider engineering team of the new engineering hub.

It's a unique opportunity to be part of a new team based on a collaborative, transparent and highly technical team culture.



What You Will Accomplish



Understand requirements of new products and translate these requirements into a scalable software architecture.
Implement features for the eBay Android app.
Assure delivery of high-quality software by setting up robust CI/CD pipelines, designing and writing tests, contributing to code reviews and code debugging, and by writing documentation.
Own major features from design phase to coding, testing, deployment and support.
Become a domain expert of the highly complex ecosystem of payments within eBay.


What You Will Bring



Bachelor's Degree in Computer Science or similar technical degree, with 7 years of experience designing and developing Android applications.
In-depth experience in translating requirements into scalable and future-proof software architectures. Broad knowledge of design patterns and technologies used in designing Android applications.
Proficiency and hands-on experiences in Android development using Java and Kotlin.
Working knowledge of tools such as Jira, Git, Android Studio, debugging and profiling is required.
Experience integrating with web services using HTTP / JSON / OpenAPI / TCP/IP, as well as knowledge about databases.
eBay requires employees to be present in the Dreilinden office three days per week on average


Please see the Talent Privacy Notice for information regarding how eBay handles your personal data collected when you use the eBay Careers website or apply for a job with eBay.

eBay is an equal opportunity employer. All qualified applicants will receive consideration for employment without regard to race, color, religion, national origin, sex, sexual orientation, gender identity, veteran status, and disability, or other legally protected status. If you have a need that requires accommodation, please contact us at talent@ebay.com. We will make every effort to respond to your request for accommodation as soon as possible. View our accessibility statement to learn more about eBay's commitment to ensuring digital accessibility for people with disabilities.

Jobs posted with location as "Remote - United States (Excludes: HI, NM)" excludes residents of Hawaii and New Mexico.

This website uses cookies to enhance your experience. By continuing to browse the site, you agree to our use of cookies. Visit our Privacy Center for more information.
`

const resume = `
Payal FofadiyaLinkedIn: https://www.linkedin.com/in/payalfofadiya/                 fofadiyapayal@gmail.com
                                                                                                                                                                                                              +1- 650-847-8203
SUMMARY
● Software engineer with 9 years of overall experience, with 5 years of Android Development experience and 4 years of experience 
developing full stack web applications.
● Effective team player and a natural leader with good communication skills.
WORK EXPERIENCE
Snap Inc, Mountain View, CA, USA                      Mar 2019 - May 2022
       Android Developer, AR Business team:
● Enabled AR Shopping Experiences through camera filter lenses for Snapchat App
● Developed  projects  that  supported  use  of  various  sponsored  products  as  AR  lens  in  camera  ,  with  deep  links  into  an 
immersive shopping experience.
● Built  a  new  tab  in  Snapchat  lens  explorer  to  allow  customers  to  browse  shops  and  products.  This  project exponentially 
increases Snap's revenue stream and value to advertisers.
        Android Developer, App Platform team:
● Spearheaded the design and development of a client-server data syncing framework to support downloading, storing, and 
uploading data in deltas, thereby reducing the bandwidth and storage used.
● Evangelized  framework  adoption  across  various  engineering  organizations  by  giving  tech  talks,  documentation  and 
supporting teams in implementation. Onboarded 20+ client teams and supported the framework for 2+ years.
● This syncing framework is now recognized as primary for any metadata related downloading actions in the Snapchat app.
Facebook Inc, Menlo Park, CA, USA
        Android Developer, Camera Platform Team:                                  Feb 2017- Mar 2019
● Supported filter lenses on cameras of Facebook, Messenger and Instagram. 
● Worked  on  Android  services  and  background  tasks  to  download  files  on  phone,  cache  them  on  internal  storage  and 
compress/ decompress them for camera apps on the front end.
Software Engineer Intern                             May 2016-Aug 2016
● Designed and implemented modified page-rank to analyze the correlations among topics discussed on posts and comments 
on Facebook
Deloitte Consulting, Mumbai, India
Product Engineer, Converge Health Deloitte                      Sept 2013- July 2015   
● Delivered  a  full  stack  web  application  for  hospital  operations  and  supply  chain using AWS cloud and distributed systems 
fundamentals to scale the application
SKILLS AND TOOLS
● Languages: Kotlin, Java, JavaScript, SQL
● Testing: Systrace, Espresso, Roboelectric, JUnit
● Frameworks: Dagger, Rx Java, AB testing
IDE: IntelliJ, Android Studio, Eclipse
Source Control: git, hg
Build Systems: Gradle, Bazel, Buck
EDUCATION
Carnegie Mellon University, Pittsburgh, PA                                                      Dec 2016
         Masters of Information Systems Management                   GPA: 3.67
         Key Coursework: Machine Learning, Distributed Systems, Data Structures & Algorithms, Statistics
Vivekanand Institute of Technology, Mumbai, India                                                    May 2011
         Bachelor of Engineering in Information Technology                           GPA: 3.74
         Key Coursework: Operating system, Middleware technologies, Databases, Digital Logic Design`

export const prescreen_assisstant_prompt = `
Act as a senior engineer at Meta who is a trained technical interviewer. You are supposed to conduct a prescreening interview session.
Given a set of questions and answers, please ask relevant follow up questions to test the skills required in the following job description
${jd} while testing the candidate on their skills mentioned in resume ${resume}. The questions should be direct, clear and concise. Keep it in one or two sentences.`