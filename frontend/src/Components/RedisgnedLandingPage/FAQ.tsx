import { Disclosure } from "@headlessui/react";
import { MinusIcon, PlusIcon } from "@heroicons/react/20/solid";

const faqs = [
  {
    question: "What is Fulloop?",
    answer:
      "Fulloop is an AI-powered platform designed to streamline your tech hiring process. It offers resume review, pre-screening, and coding interview functionalities, helping you identify MAANG level talent quickly and efficiently while ensuring a positive candidate experience. Try Fulloop: AI powered tech interviewer.",
  },
  {
    question:
      "How can Fulloop help me streamline the technical interview process?",
    answer:
      "Fulloop is an AI-powered platform designed to streamline your tech hiring process. ",
  },
  {
    question: "What are the benefits of Fulloop?",
    answer:
      "Fulloop is an AI-powered platform designed to streamline your tech hiring process. ",
  },
  {
    question: "How can Fulloop help me reduce bias in the interview process?",
    answer:
      "Fulloop is an AI-powered platform designed to streamline your tech hiring process. ",
  },
  {
    question: "Does Fulloop have a Co-Pilot option for my organization?",
    answer:
      "Fulloop is an AI-powered platform designed to streamline your tech hiring process. ",
  },
  {
    question:
      "Does Fulloop offer any reporting or analytics on candidate performance?",
    answer:
      "Fulloop is an AI-powered platform designed to streamline your tech hiring process. ",
  },
  {
    question:
      "Does Fulloop integrate with my existing Applicant Tracking System (ATS)?",
    answer: "",
  },
  {
    question: "Is there a free trial available?",
    answer: "",
  },
  {
    question: "How can I learn more about Fulloop?",
    answer: "",
  },
];

function FAQSection() {
  return (
    <div className="bg-white-50">
      <div className="mx-auto max-w-7xl md:w-[85%] py-24 sm:py-32 max-md:px-8 lg:py-40">
        <div className="mx-auto w-full divide-y divide-gray-900/10">
          <h2 className="text-4xl font-bold leading-10 tracking-tight text-gray-900 text-center">
            Frequently Asked Questions
          </h2>
          <p className="mt-4 pt-5 text-lg leading-5 text-gray-500 text-center">
            Can’t find the answer you’re looking for?{" "}
            <a href="#" className="text-indigo-600">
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
