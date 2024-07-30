import { useEffect, useState } from "react";
import LandingPageTopBar from "./LandingPageTopBar";
import LooperSteps from "./LooperSteps";
import Stats from "./Stats";
import VideoSection from "./VideoSection";
import WelcomeToFulloop from "./WelcomeToFulloop";
import InterviewerCopilot from "./InterviewerCopilot/InterviewerCopilot";
import FAQSection from "./FAQ";
import FooterComponent from "./Footer";
import DemoBookingForm from "./DemoBookingForm";

const RedesignedLandingPage = () => {
  const [width, setWidth] = useState(window.innerWidth);

  useEffect(() => {
    const handleResize = () => {
      setWidth(window.innerWidth);
    };

    window.addEventListener("resize", handleResize);

    return () => {
      window.removeEventListener("resize", handleResize);
    };
  }, []);
  return (
    <>
      <LandingPageTopBar />
      <WelcomeToFulloop />
      <Stats />
      <DemoBookingForm />
      <VideoSection />
      <LooperSteps width={width} />
      <InterviewerCopilot />
      <FAQSection />
      <FooterComponent />
    </>
  );
};

export default RedesignedLandingPage;
