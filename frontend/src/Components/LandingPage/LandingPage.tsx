// import Button from "@src/Shared/Button/Button";
import WelcomeToPrepto from "./WelcomeToPrepto";
import QuickStart from "./QuickStart";
import PreptorIntros from "./PreptorIntros";
import Footer from "./Footer";
import DemoVideos from "./DemoVideos";
import Testimonials from "./Testimonials";
import Stats from "./Stats";
import { useEffect, useState } from "react";
import { ENV_MODES } from "@src/Shared/const";
import Button from "@src/Shared/Button/Button";
import { PATHS } from "@src/Shared/const";
import { useNavigate } from "react-router-dom";
import clsx from "clsx";

const MODE = import.meta.env.VITE_MODE as string;

const LandingPage = () => {
  const [width, setWidth] = useState(window.innerWidth);
  const navigate = useNavigate();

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
    <div>
      <header className="bg-white-50 flex justify-center">
        <nav
          className="flex items-center justify-between py-6 w-[85%]"
          aria-label="Global"
        >
          <div className="flex-1">
            <a href="#">
              <span className="sr-only">Your Company</span>
              <img
                src={clsx(
                  MODE === ENV_MODES.DEV
                    ? "/assets/fullloopLogo.png"
                    : "/assets/prepto_logo.svg"
                )}
                alt="Prepto Logo"
                width={150}
                height={50}
              />
            </a>
          </div>
          <div className="flex flex-1 justify-end">
            {(MODE === ENV_MODES.DEMO || MODE === ENV_MODES.DEV) && (
              <Button
                title="Sign in"
                onClick={() => navigate(PATHS.SIGN_IN_CHOICE)}
              />
            )}
            {/* <a href="/sign-in">
              <Button title="Sign in" />
            </a> */}
          </div>
        </nav>
      </header>
      <WelcomeToPrepto width={width} />
      <Stats />
      <DemoVideos width={width} />
      <Testimonials />
      <QuickStart />
      <PreptorIntros />
      <Footer />
    </div>
  );
};

export default LandingPage;
