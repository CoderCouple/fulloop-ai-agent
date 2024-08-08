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
import PricingCards from "./Pricing";
import { useLocalStorageHook } from "../Client/Dashboard/localStorageHook";

const RedesignedLandingPage = () => {
  const [width, setWidth] = useState(window.innerWidth);
  const [activeTab, setActiveTab] = useState<string>("Home");
  const { clearLocalStorage } = useLocalStorageHook();

  useEffect(() => {
    const handleResize = () => {
      setWidth(window.innerWidth);
    };

    window.addEventListener("resize", handleResize);
    clearLocalStorage();

    return () => {
      window.removeEventListener("resize", handleResize);
    };



  }, []);

  return (
    <>
      <LandingPageTopBar setActiveTab={setActiveTab} activeTab={activeTab} />
      {activeTab === "Pricing" ? (
        <div className="-mt-24">
          <PricingCards />
        </div>
      ) : (
        <>
          <WelcomeToFulloop />
          <Stats />
          <DemoBookingForm />
          <VideoSection />
          <InterviewerCopilot />
          <LooperSteps width={width} />
          <FAQSection />
          <FooterComponent />
        </>
      )}
    </>
  );
};

export default RedesignedLandingPage;
