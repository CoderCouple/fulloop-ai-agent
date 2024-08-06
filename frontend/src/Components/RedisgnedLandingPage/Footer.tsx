import { SVGProps, useState } from "react";
import ContactCard from "./ContactCard";
import { saveClientEmailForDemo } from "./api/API";
import SubmissionFeedbackView from "../Client/Common/SubmissionFeedbackView/SubmissionFeedbackView";
import { Link } from "react-router-dom";

const navigation = {
  product: [
    { name: "Auto Pilot", href: "#autopilot" },
    { name: "Co-Pilot", href: "#co-pilot" },
  ],
  other: [
    { name: "Integration", href: "#integration" },
    {
      name: "Community",
      href: "https://join.slack.com/t/fulloop/shared_invite/zt-2egy3lmmb-X19PDmkNv_mPpuBLjHrJDA",
    },
    { name: "FAQs", href: "#faq" },
    { name: "Contact Us", href: "#contactUs" },
    { name: "Privacy Policy", href: "/privacy" },
    { name: "Terms & Conditions", href: "/tnc" },
  ],
  social: [
    {
      name: "LinkedIn",
      href: "https://linkedin.com/company/fulloop",
      icon: (props: JSX.IntrinsicAttributes & SVGProps<SVGSVGElement>) => (
        <svg fill="white" viewBox="2 2 20 22" {...props}>
          <path d="M20.447 20.452H16.89v-5.568c0-1.328-.026-3.039-1.848-3.039-1.849 0-2.133 1.447-2.133 2.942v5.665H9.354V9h3.41v1.561h.048c.475-.899 1.637-1.848 3.37-1.848 3.6 0 4.264 2.368 4.264 5.448v6.291zM5.337 7.433c-1.096 0-1.984-.888-1.984-1.983 0-1.097.888-1.984 1.984-1.984 1.096 0 1.984.887 1.984 1.984 0 1.096-.888 1.983-1.984 1.983zM7.119 20.452H3.558V9h3.561v11.452zM22.225 0H1.771C.79 0 0 .77 0 1.727v20.546C0 23.23.79 24 1.771 24h20.453C23.206 24 24 23.23 24 22.273V1.727C24 .77 23.206 0 22.225 0z" />
        </svg>
      ),
    },
    {
      name: "X",
      href: "https://x.com/fulloopAI",
      icon: (props: JSX.IntrinsicAttributes & SVGProps<SVGSVGElement>) => (
        <svg fill="white" viewBox="0 0 24 24" {...props}>
          <path d="M13.6823 10.6218L20.2391 3H18.6854L12.9921 9.61788L8.44486 3H3.2002L10.0765 13.0074L3.2002 21H4.75404L10.7663 14.0113L15.5685 21H20.8131L13.6819 10.6218H13.6823ZM11.5541 13.0956L10.8574 12.0991L5.31391 4.16971H7.70053L12.1742 10.5689L12.8709 11.5655L18.6861 19.8835H16.2995L11.5541 13.096V13.0956Z" />
        </svg>
      ),
    },
    {
      name: "YouTube",
      href: "https://www.youtube.com/@fulloop",
      title: "Youtube",
      icon: (props: JSX.IntrinsicAttributes & SVGProps<SVGSVGElement>) => (
        <svg fill="white" viewBox="0 0 20 24" {...props}>
          <path
            fillRule="evenodd"
            d="M19.812 5.418c.861.23 1.538.907 1.768 1.768C21.998 8.746 22 12 22 12s0 3.255-.418 4.814a2.504 2.504 0 0 1-1.768 1.768c-1.56.419-7.814.419-7.814.419s-6.255 0-7.814-.419a2.505 2.505 0 0 1-1.768-1.768C2 15.255 2 12 2 12s0-3.255.417-4.814a2.507 2.507 0 0 1 1.768-1.768C5.744 5 11.998 5 11.998 5s6.255 0 7.814.418ZM15.194 12 10 15V9l5.194 3Z"
            clipRule="evenodd"
          />
        </svg>
      ),
    },
  ],
};

function FooterComponent() {
  const [email, setEmail] = useState("");
  const [submitted, setSubmitted] = useState(false);

  const handleInputChange = (event: { target: { value: string } }) => {
    setEmail(event.target.value);
  };

  const handleButtonClick = (event: React.FormEvent) => {
    event.preventDefault();
    if (email) {
      saveClientEmailForDemo(email);
      setSubmitted(true);
    }
  };

  const handleContactClick = () => {
    window.location.href =
      "mailto:support@prepto.com?subject=I%20want%20to%20know%20more.";
  };

  return (
    <footer className="relative bg-black-950 flex justify-center">
      <div className="max-w-[85%]">
        <div className="relative">
          <ContactCard className="top-0 left-1/2 transform -translate-x-1/6 -translate-y-20 z-10 mt-10" />
        </div>
        <div className="flex mx-auto px-6 pb-8 pt-20 sm:pt-0 lg:px-8  max-md:flex-col">
          <div>
            <img
              src="/assets/final footer logo.png"
              alt="Fulloop"
              className="h-35 w-40 transform scale-110"
            />

            <div>
              <h3 className="text-sm leading-6 text-gray-400 whitespace-nowrap">
                AI Powered Tech Interviews
              </h3>
            </div>
            <div className="flex space-x-6 md:order-2 mt-5 mb-5">
              {navigation.social.map((item) => (
                <a
                  key={item.name}
                  href={item.href}
                  className="text-gray-500 hover:text-gray-400"
                >
                  <span className="sr-only">{item.name}</span>
                  <item.icon aria-hidden="true" className="h-6 w-6" />
                </a>
              ))}
            </div>
          </div>
          <div className="xl:grid xl:grid-cols-3 xl:gap-8">
            <div className=" grid-cols-2 gap-8 xl:col-span-2 lg:justify-self-center">
              <div className="md:grid md:grid-cols-2 md:gap-20 md:ml-10">
                <div>
                  <h3 className="text-sm font-semibold leading-6 text-white-50">
                    Product
                  </h3>
                  <ul role="list" className="mt-6 space-y-4">
                    {navigation.product.map((item) => (
                      <li key={item.name}>
                        <a
                          href={item.href}
                          className="text-sm leading-6 text-gray-300 hover:text-white-50"
                        >
                          {item.name}
                        </a>
                      </li>
                    ))}
                  </ul>
                </div>
                <div className="mt-10 md:mt-0">
                  <h3 className="text-sm font-semibold leading-6 text-white-50">
                    Connect
                  </h3>
                  <ul role="list" className="mt-6 space-y-4">
                    {navigation.other.map((item) => (
                      <li key={item.name}>
                        {item.name === "Contact Us" ? (
                          <a
                            onClick={handleContactClick}
                            className="text-sm leading-6 text-gray-300 hover:text-white-50 hover:cursor-pointer"
                          >
                            {item.name}
                          </a>
                        ) : item.href.startsWith("/") ? (
                          // Internal link
                          <Link
                            to={item.href}
                            className="text-sm leading-6 text-gray-300 hover:text-white-50"
                          >
                            {item.name}
                          </Link>
                        ) : (
                          // External link or anchor link
                          <a
                            href={item.href}
                            className="text-sm leading-6 text-gray-300 hover:text-white-50"
                          >
                            {item.name}
                          </a>
                        )}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
            <div className="mt-10 xl:mt-0">
              <h3 className="text-sm font-semibold leading-6 text-white">
                Subscribe to our newsletter
              </h3>
              <p className="mt-2 text-sm leading-6 text-gray-300">
                Contact us to get Looped in.
              </p>
              {submitted ? (
                <SubmissionFeedbackView />
              ) : (
                <form
                  className="mt-4 sm:flex sm:max-w-md"
                  onSubmit={handleButtonClick}
                >
                  <label htmlFor="email-address" className="sr-only">
                    Email address
                  </label>
                  <input
                    id="email-address"
                    name="email-address"
                    type="email"
                    value={email}
                    onChange={handleInputChange}
                    required
                    placeholder="Enter your email"
                    autoComplete="email"
                    className="w-full min-w-0 appearance-none rounded-md border-0 bg-white/5 px-3 py-1.5 text-base text-white shadow-sm ring-1 ring-inset ring-white/10 placeholder:text-gray-500 focus:ring-2 focus:ring-inset focus:ring-indigo-500 sm:w-64 sm:text-sm sm:leading-6 xl:w-full"
                  />
                  <div className="mt-4 sm:ml-4 sm:mt-0 sm:flex-shrink-0">
                    <button
                      type="submit"
                      className="flex w-full items-center justify-center rounded-md bg-primary-800 px-3 py-2 text-sm font-semibold text-white-50 shadow-sm hover:bg-primary-600 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-600"
                    >
                      Request Demo
                    </button>
                  </div>
                </form>
              )}
            </div>
          </div>
        </div>
        <div className="mt-16 border-t border-white/10 pt-8 sm:mt-20 md:flex md:items-center md:justify-between lg:mt-24 mb-5">
          <p className="mt-8 text-xs leading-5 text-gray-400 md:order-1 md:mt-0">
            &copy; 2024 Fulloop, Inc. All rights reserved.
          </p>
        </div>
      </div>
    </footer>
  );
}

export default FooterComponent;
