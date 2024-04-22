import { Transition } from "@headlessui/react";
import {
  ArrowLongLeftIcon,
  ArrowLongRightIcon,
} from "@heroicons/react/20/solid";
import { useEffect, useState } from "react";

const Testimonials = () => {
  const INTERVAL_LENGTH = 4000;
  const AUTOPLAY = true;

  const items = [
    {
      name: "Abhi Bachu",
      testimonial:
        "Prepto stands out as the most innovative platform I've encountered during my coding interviews. Its AI proctoring feature is truly remarkable, seamlessly converting voice to text, making the assessment process incredibly convenient. I believe this type of technology should be adopted by all companies conducting assessments.",
      image:
        "https://images.clerk.dev/oauth_google/img_2fFIERWg76kEg6oI9W90cu4SZM0",
      designation: "Student , California State University, Long Beach",
    },
    {
      name: "Varsha Raj",
      testimonial:
        "I thoroughly enjoyed the process and found it quite insightful. Preptor Pi is knowledgeable and it was a good brainstorming conversation I had with her. Overall process was unique and innovative.",
      image: "https://www.gravatar.com/avatar?d=mp",
      designation: "Student, Purdue University",
    },
    {
      name: "Zhuolun Li",
      testimonial:
        "The preptoAI could test our abilities more comprehensively. What's more, PreptoAI could give me clear instructions when I made mistakes, it was better than just an error output like other online assessments and I could even discuss the problem with her, making the process going smoothly. In my point of view, it will be the future of interview and it is more efficient and reasonable.",
      image:
        "https://images.clerk.dev/oauth_google/img_2fEF2QIoxap0AT0aMlkj5RVTVXN",
      designation: "Student, New York University",
    },
    {
      name: "Disha Shetiya",
      testimonial:
        "The interview process was a stimulating one that I greatly liked. The dynamic format of Preptor Pi's questions pushed me to use critical thinking skills and efficiently apply what I knew about data structures and algorithms. I like how problem-solving and quality were prioritized over quantity. This made it easier for me to concentrate on offering a comprehensive solution to the given situation.",
      image:
        "https://images.clerk.dev/oauth_google/img_2fEd8HeZh1aEvriVsQr0hRevfhP",
      designation: "Student, University of Illinois Springfield",
    },
    {
      name: "Yash Jhaveri",
      testimonial:
        "I really liked the platform and the interview experience. It uses the best of AI and logical thinking which would be the new norm in software. It allows real-time feedback about our logical approach and also helps to point out the minor or major issues in our code or approach. It is really interactive and really helps developers and programmers.",
      image:
        "https://images.clerk.dev/oauth_google/img_2f9E4pdJoKKRrSo37AH4EnffWYv",
      designation: "Student, University of Southern California",
    },
    {
      name: "Harsh Thakkar",
      testimonial:
        "I had a great experience with Preptor. It was a very unique experience for me. The AI assistant asked for clarifications on my approach making the conversation feel like a real interview. The platform was user-friendly, and the variety of mock interviews available really helped me prepare.",
      image: "https://www.gravatar.com/avatar?d=mp",
      designation: "Student , University of Southern California",
    },
  ];

  const [currentItem, setCurrentItem] = useState(0);

  const prev = () =>
    setCurrentItem((curr) => (curr === 0 ? items.length - 1 : curr - 1));
  const next = () =>
    setCurrentItem((curr) => (curr === items.length - 1 ? 0 : curr + 1));

  useEffect(() => {
    if (!AUTOPLAY) return;
    const interval = setInterval(next, INTERVAL_LENGTH);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="flex justify-center bg-white-50">
      <div className="max-sm:w-[90%] sm:max-lg:w-[80%] w-[65%] flex flex-col">
        <div className="text-center text-4xl font-bold mt-5 text-main-color-900">
          Testimonials
        </div>
        <svg
          className="h-12 mx-auto mb-3 text-gray-400 dark:text-gray-600 mt-10"
          viewBox="0 0 24 27"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <path
            d="M14.017 18L14.017 10.609C14.017 4.905 17.748 1.039 23 0L23.995 2.151C21.563 3.068 20 5.789 20 8H24V18H14.017ZM0 18V10.609C0 4.905 3.748 1.038 9 0L9.996 2.151C7.563 3.068 6 5.789 6 8H9.983L9.983 18L0 18Z"
            fill="currentColor"
          />
        </svg>
        <section className="relative max-sm:h-[550px] sm:max-md:h-[400px] md:max-lg:h-[300px] h-[280px] w-full overflow-hidden text-center">
          {items.map((item, index) => (
            <Transition
              key={index}
              show={currentItem === index}
              enter="transition-opacity duration-1000"
              enterFrom="opacity-0"
              enterTo="opacity-100"
              leave="transition-opacity duration-1000"
              leaveFrom="opacity-100"
              leaveTo="opacity-0"
            >
              <div className="absolute w-full">
                <div className="text-2xl font-medium text-gray-900">
                  "{item.testimonial}"
                </div>
                <div className="flex max-sm:flex-col items-center justify-center gap-2 mt-4">
                  <div className="flex gap-2 items-center">
                    <img
                      src={item.image || ""}
                      width={30}
                      className="rounded-full"
                    />
                    <div className="font-semibold">{item.name}</div>
                  </div>
                  <div className="max-md:hidden border-l-1 border h-6" />
                  <div>{item.designation}</div>
                </div>
              </div>
            </Transition>
          ))}
        </section>
        <div className="flex justify-center gap-16 mb-5">
          <ArrowLongLeftIcon
            className="h-10 w-10 cursor-pointer"
            onClick={() => prev()}
          />
          <ArrowLongRightIcon
            className="h-10 w-10 cursor-pointer"
            onClick={() => next()}
          />
        </div>
      </div>
    </div>
  );
};

export default Testimonials;
