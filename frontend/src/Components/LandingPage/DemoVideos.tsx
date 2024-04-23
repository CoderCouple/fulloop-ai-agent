interface DemoVideosProps {
  width: number;
}

const DemoVideos = ({ width }: DemoVideosProps) => {
  let videoWidth = width < 768 ? width - 50 : 450;
  let videoHeight = width < 768 ? width * 0.5 : 315;
  return (
    <div className="bg-main-color-900 flex flex-col items-center">
      <div className="text-center mt-10 mb-5 text-4xl font-bold text-white-50">
        Demos
      </div>
      <div className="w-[90%] my-5 flex flex-col lg:flex-row lg:justify-around gap-4 items-center justify-center">
        <div>
          <iframe
            width={`${videoWidth}`}
            height={`${videoHeight}`}
            src="https://www.youtube.com/embed/7UU-y50tYDs?si=zXO3GoRuclD1Xfvq&rel=0"
            title="youtube video player"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
            referrerPolicy="strict-origin-when-cross-origin"
            allowFullScreen
          />
          <div className="text-4xl font-semibold m-5 p-5 text-center text-white-50">
            System Design Interview
          </div>
        </div>
        <div>
          <iframe
            width={`${videoWidth}`}
            height={`${videoHeight}`}
            src="https://www.youtube.com/embed/bFbJA3XBYSk?si=M2gd97ul1EnTxF2v&rel=0"
            title="youtube video player"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
            referrerPolicy="strict-origin-when-cross-origin"
            allowFullScreen
          />
          <div className="text-4xl font-semibold m-5 p-5 text-center text-white-50">
            Coding Interview
          </div>
        </div>
      </div>
    </div>
  );
};

export default DemoVideos;
