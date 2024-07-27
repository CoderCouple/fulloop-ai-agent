import clsx from "clsx";
import { useEffect, useRef, useState } from "react";

interface LooperStepsProps {
  width: number;
}

const LooperSteps = ({ width }: LooperStepsProps) => {
  const ref = useRef<HTMLDivElement>(null);
  const [scrollHeight, setScrollHeight] = useState(0);

  const getScrollFactor = (width_: number) => {
    if (1024 <= width_ && width_ < 1300) {
      return 420;
    } else if (width_ >= 1300) {
      return 550;
    }
    return 1;
  };

  const SCROLL_FACTOR = getScrollFactor(width);

  const STEPS = [
    {
      step: "Configure Job & Interview Loop",
      description: "",
      fromHeight: 0,
      toHeight: SCROLL_FACTOR,
      src: "/assets/LandingPage/jobListVid.mp4",
    },
    {
      step: "Get resumes evaluated by AI",
      description: "",
      fromHeight: SCROLL_FACTOR,
      toHeight: 2 * SCROLL_FACTOR,
      src: "/assets/LandingPage/jobListVid.mp4",
    },
    {
      step: "Analyze resumes wither AI precision, highlight key sections for quick insights",
      description: "",
      fromHeight: 2 * SCROLL_FACTOR,
      toHeight: 3 * SCROLL_FACTOR,
      src: "/assets/LandingPage/resumeDemoVid.mp4",
    },
    {
      step: "Loopers will screen candidates",
      description: "",
      fromHeight: 3 * SCROLL_FACTOR,
      toHeight: 4 * SCROLL_FACTOR,
      src: "/assets/LandingPage/prescreeningVid.mp4",
    },
    {
      step: "Loopers will be coding round interviewers",
      description: "",
      fromHeight: 4 * SCROLL_FACTOR,
      toHeight: 5 * SCROLL_FACTOR,
      src: "/assets/LandingPage/codingVid.mp4",
    },
    {
      step: "Hire with detailed candidate reviews",
      description: "",
      fromHeight: 5 * SCROLL_FACTOR,
      toHeight: 50 * SCROLL_FACTOR,
      src: "/assets/LandingPage/feedbackVid.mp4",
    },
  ];

  const onScroll = () => {
    if (ref.current) {
      const rect = ref.current?.getBoundingClientRect();

      if (rect.top < 0) {
        setScrollHeight(Math.abs(rect.top));
      }
    }
  };

  useEffect(() => {
    window.addEventListener("scroll", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
    };
  }, []);

  return (
    <>
      <div className="flex flex-col items-center bg-white-50">
        <div className="flex flex-col mt-14">
          <h3 className="text-center text-primary-700 font-semibold">
            Want Full Automation?
          </h3>
          <h1 className="text-center font-semibold text-2xl md:text-3xl my-3 md:mx-auto mx-10">
            You configure the job description,{" "}
            <span className="text-primary-600">Loopers</span> will do everything
            else.
          </h1>
          <p className="text-center mx-10 md:mx-auto max-w-xl">
            Experience the power and precision of AI conducting interviews and
            evaluating candidates
          </p>
        </div>
        <div className="flex flex-row mx-8 w-[70%]  justify-center" ref={ref}>
          <div className="lg:w-[40%] lg:sticky lg:top-0  lg:h-[15%] lg: min-h-[500px] lg:mr-3 pt-28">
            <div className="relative w-full lg:border-l-2 border-l-black-300 ease-in ">
              {STEPS.map((step) => (
                <div className="flex items-center pt-6 max-lg:mb-5">
                  {step.fromHeight <= scrollHeight &&
                    scrollHeight < step.toHeight && (
                      <div className=" absolute -left-1 h-8 w-1.5 bg-primary-600 rounded-full max-lg:hidden" />
                    )}
                  <div
                    className={clsx(
                      {
                        "lg:text-2xl lg:font-bold lg:text-primary-600":
                          step.fromHeight <= scrollHeight &&
                          scrollHeight < step.toHeight,
                      },
                      " lg:ease-in lg:duration-300 lg:pl-3 flex flex-col w-full justify-center max-lg:text-lg"
                    )}
                  >
                    <div className="max-lg:mb-3 max-lg:text-xl max-lg:font-semibold">
                      {step.step}
                    </div>
                    <div className="lg:hidden  flex justify-center">
                      <video
                        src={step.src}
                        autoPlay
                        loop
                        playsInline
                        muted
                        width="100%"
                        className="h-auto min-w-[250px] border-2"
                      />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
          <div className="w-[60%] flex justify-center items-center flex-col max-lg:hidden pt-24 pb-16">
            {STEPS.map((step, index) => (
              <>
                <div
                  className={clsx("w-[100%] mt-2 min-w-[400px]", {
                    "mb-48": index < STEPS.length - 1,
                  })}
                >
                  <video
                    src={step.src}
                    autoPlay
                    loop
                    playsInline
                    muted
                    width="100%"
                    className="h-auto min-w-[250px] border-2"
                  />
                </div>
              </>
            ))}
          </div>
        </div>
      </div>
    </>
  );
};

export default LooperSteps;
