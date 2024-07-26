import LandingPageTopBar from "./LandingPageTopBar";
import Stats from "./Stats";

const LandingPage = () => {
  return (
    <>
      <LandingPageTopBar></LandingPageTopBar>
      <Stats />
    </>
  ); //Calling it here, although it is kept in the old LandingPage as well)
};

export default LandingPage;
