import { Disclosure } from "@headlessui/react";
import { MinusIcon, PlusIcon } from "@heroicons/react/20/solid";

const faqs = [
  {
    question: "What is Fulloop?",
    answer:
      "At Fulloop, we uses AI to streamline and enhance the technical interview process. We offer multi-round tech interviews using various AI avatars called Loopers, each specializing in different technical domains such as resume review, tech screen, coding, system design, etc. These loopers provide structured and detailed feedback for each interview round, making a comprehensive interview process accessible to companies of all sizes.",
  },
  {
    question:
      "How can Fulloop help me streamline the technical interview process?",
    answer:
      "Fulloop automates the entire multi-round technical interview process typically seen in large tech companies. By utilizing AI avatars to conduct different rounds of interviews, it saves time and resources while ensuring consistent and efficient candidate assessments. This allows hiring teams to focus on other critical aspects of the recruitment process.",
  },
  {
    question: "What are the benefits of Fulloop?",
    answer:
      "Efficiency: Automates multiple rounds of technical interviews, saving time and resources. \n Consistency: Ensures standardized evaluation for all candidates. \nComprehensive Feedback: Each AI Looper specializes in different technical areas, providing detailed feedback. \nScalability: Makes structured, multi-round interviews feasible for companies of all sizes. \nAccessibility: Allows small and medium-sized enterprises to conduct thorough technical assessments similar to those used by large tech companies.",
  },
  {
    question: "How can Fulloop help me reduce bias in the interview process?",
    answer:
      "Fulloop's AI Loopers conduct interviews based on predefined criteria and standardized questions, reducing the potential for human bias. This consistent approach ensures that all candidates are evaluated on the same metrics, promoting fairness and objectivity in the hiring process.",
  },
  {
    question: "Does Fulloop have a Co-Pilot option for my organization?",
    answer:
      "Yes, Fulloop offers a Co-Pilot option designed to assist human interviewers in conducting interviews. The Looper co-pilot suggests the right questions, follow-ups, hints and finally evaluates the candidates, thus enabling anyone including recruiters to conduct technical interviews leaving the engineering team free to focus on the impactful projects.",
  },
  {
    question:
      "Does Fulloop offer any reporting or analytics on candidate performance?",
    answer:
      "Yes, Fulloop provides detailed reporting and analytics on candidate performance in each round. This includes insights into candidates' strengths and weaknesses, and scores based on various metrics relevant to each round of interview, allowing hiring teams to make informed decisions based on comprehensive data.",
  },
  {
    question: "Is there a free trial available?",
    answer:
      "Yes, Fulloop offers a free trial to try out resume reviews and tech screening interviews to enable organizations to experience the platform's capabilities before making a commitment. You can sign up for the demo on our website and we will reach out to you with more information.",
  },
  {
    question: "How can I learn more about Fulloop?",
    answer:
      "To learn more about Fulloop, you can visit our website and request a demo. We are happy to provide additional information and answer any questions you may have.",
  },
];

function FAQSection() {
  return (
    <div className="bg-white-50">
      <div className="mx-auto max-w-7xl md:w-[85%] py-24 sm:py-32 max-md:px-8 lg:py-40">
        <div id="faq" className="mx-auto w-full divide-y divide-gray-900/10">
          <h2 className="text-4xl font-bold leading-10 tracking-tight text-gray-900 text-center">
            Frequently Asked Questions
          </h2>
          <p className="mt-4 pt-5 text-lg leading-5 text-gray-500 text-center">
            Can’t find the answer you’re looking for?{" "}
            <a href="#contactUs" className="text-indigo-600">
              Contact Us
            </a>
          </p>
          <dl className="mt-5 space-y-6 divide-y divide-gray-900/10">
            {faqs.map((faq) => (
              <Disclosure key={faq.question} as="div" className="pt-6">
                {({ open }) => (
                  <>
                    <dt className="text-lg">
                      <Disclosure.Button className="group flex w-full items-start justify-between text-left text-gray-900">
                        <span className="font-semibold leading-7">
                          {faq.question}
                        </span>
                        <span className="ml-6 flex h-7 items-center">
                          {open ? (
                            <MinusIcon
                              aria-hidden="true"
                              className="h-6 w-6 text-black-800"
                            />
                          ) : (
                            <PlusIcon
                              aria-hidden="true"
                              className="h-6 w-6 text-black-800"
                            />
                          )}
                        </span>
                      </Disclosure.Button>
                    </dt>
                    <Disclosure.Panel as="dd" className="mt-2 pr-12">
                      <p className="text-base leading-7 text-gray-600">
                        {faq.answer}
                      </p>
                    </Disclosure.Panel>
                  </>
                )}
              </Disclosure>
            ))}
          </dl>
        </div>
      </div>
    </div>
  );
}

export default FAQSection;
