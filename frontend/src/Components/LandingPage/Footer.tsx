import { EnvelopeIcon } from "@heroicons/react/20/solid";

const Footer = () => {
  return (
    <>
      <div className="flex justify-center bg-primary-50">
        <div className="w-[85%] flex justify-between md:gap-8 pt-10">
          <img
            src="/assets/LandingPage/GirlSendingMail.png"
            width="45%"
            height={20}
            className="max-md:hidden max-w-[400px] pt-6"
            style={{ height: "auto" }}
          />
          <div className="flex flex-col mb-10">
            <div className="flex flex-col">
              <div className="flex font-medium flex-row md:flex-col gap-1 lg:flex-row text-2xl mb-5">
                Join Prepto communities that support both university students
                and professionals alike.
              </div>
              <a
                href="https://join.slack.com/t/preptointervi-wjf8303/shared_invite/zt-2esen9gwg-Cx017SW56dkDGhBUlyw3NA"
                target="_blank"
              >
                <div className="flex bg-white-50 w-44 gap-3 p-2 rounded-xl border border-black-400">
                  <img
                    src="/assets/LandingPage/slack.svg"
                    width={40}
                    height={40}
                  />
                  <div className="text-black-950">Jobseekers Community</div>
                </div>
              </a>
            </div>
          </div>
        </div>
      </div>
      <div className="flex justify-center bg-main-color-900">
        <div className="w-[85%] flex justify-between my-10 max-md:flex-col gap-4">
          <img
            src="/assets/fullloopLogo.png"
            className="bg-white-50 p-1"
            alt="Prepto Logo"
            width={250}
            height={50}
          />
          <div className="flex  justify-between w-1/2 max-lg:flex-col gap-4">
            <div className="flex items-center gap-2">
              <EnvelopeIcon className="-ml-0.5 h-7 w-7 text-white-50" />
              <div className="flex flex-col">
                <div className="font-bold text-sm text-white-50">Email</div>
                <div className="text-sm text-white-50">support@prepto.com</div>
              </div>
            </div>
            <div className="flex gap-2">
              <a
                href="https://www.linkedin.com/company/prepto-ai"
                target="_blank"
              >
                <img src="/assets/LandingPage/LinkedInIcon.png" width={45} />
              </a>
              <div>
                <img src="/assets/LandingPage/InstagramIcon.png" width={45} />
              </div>
              <div>
                <img src="/assets/LandingPage/XIcon.png" width={45} />
              </div>
              <div>
                <img src="/assets/LandingPage/YouTubeIcon.png" width={45} />
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default Footer;
