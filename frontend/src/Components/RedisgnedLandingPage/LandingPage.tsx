import LandingPageTopBar from "./LandingPageTopBar";
import Stats from "./Stats";
import WelcomeToFulloop from "./WelcomeToFulloop";

const LandingPage = () => {
  return (
    <>
      <LandingPageTopBar></LandingPageTopBar>
      <WelcomeToFulloop></WelcomeToFulloop>
      <Stats />
    </>
  ); //Calling it here, although it is kept in the old LandingPage as well)
};

export default LandingPage;
