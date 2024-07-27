import CopilotHeading from "./CopilotHeading";

export default function InterviewerCopilot() {
  return (
    <div className="mx-auto flex justify-center bg-white-50 flex-col">
      <div>
        <CopilotHeading />
      </div>
      <div className="flex flex-col md:flex-row mx-auto gap-10 my-16 max-2xl:ml-5 max-2xl:mr-5 items-center">
        <div className="mx-auto md:w-1/2">
          {/* <img src="/assets/copilotLeftImage.png" alt="" /> */}
          <video
            src="/assets/copilotGif.mp4"
            autoPlay
            loop
            playsInline
            muted
            className="md:ml-10 md:mr-10 h-auto"
          />
        </div>

        <div className="mx-auto md:w-1/2 md:ml-10">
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
  );
}
