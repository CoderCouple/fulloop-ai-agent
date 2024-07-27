import CopilotHeading from "./CopilotHeading";

export default function InterviewerCopilot() {
  return (
    <div className="flex justify-center flex-col bg-white-50">
      <div>
        <CopilotHeading />
      </div>
      <div className="flex justify-center">
        <div className="flex flex-col md:w-[85%] md:flex-row gap-10 my-16 max-2xl:ml-5 max-2xl:mr-5 items-center">
          <div className="md:w-1/2 flex justify-center">
            <video
              src="/assets/copilotGif.mp4"
              autoPlay
              loop
              playsInline
              muted
              width="100%"
            />
          </div>

          <div className="flex justify-center md:w-1/2">
            <img
              src="/assets/copilotRightImage.png"
              alt=""
              className="hidden md:block"
              loading="lazy"
            />
            <img
              src="/assets/copilotRightImageSmallerScreen.png"
              alt=""
              className="block md:hidden"
              loading="lazy"
            />
          </div>
        </div>
      </div>
    </div>
  );
}
