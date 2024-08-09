import { fontSizes } from "@src/Shared/fontSizes";

export default function CopilotHeading() {
  return (
    <div className="flex flex-col mt-14">
      <h3
        className={`${fontSizes["heading-5"]} text-center text-primary-700 font-semibold`}
      >
        Two Products. One Goal. Next Gen Tech Hiring.
      </h3>
      <h1
        className={`${fontSizes["heading-2"]} text-center my-3 md:mx-auto mx-10 font-semibold`}
      >
        Experience the power and precision of AI Hiring{" "}
      </h1>
      <p
        className={`${fontSizes["heading-5"]} text-center mx-10 md:mx-auto max-w-3xl`}
      >
        Tailor your hiring process from job descriptions to interview loop. Join
        the revolution of AI interviews for smarter and seamless hiring.
      </p>
    </div>
  );
}
