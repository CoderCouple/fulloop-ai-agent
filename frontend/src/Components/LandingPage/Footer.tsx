import { EnvelopeIcon } from "@heroicons/react/20/solid";

const Footer = () => {
  return (
    <>
      <div className="flex justify-center bg-primary-50">
        <div className="w-[85%] flex justify-between mt-20">
          <img src="/src/assets/LandingPage/GirlSendingMail.png" width={300} />
          <div className="flex flex-col">
            <div className="flex flex-col">
              <div className="flex font-medium flex-row md:flex-col gap-1 lg:flex-row text-2xl">
                Join Prepto Discord Community for university students
                <div className="text-main-color-900">Jobs + Internship</div>
              </div>
              <div className="text-main-color-900">support@prepto.com</div>
            </div>
            <div className="flex flex-col mt-10">
              <div className="flex font-medium gap-1 text-2xl">
                Join Prepto Discord Community for professionals looking to
                elevate their career
              </div>
              <div className="text-main-color-900">support@prepto.com</div>
            </div>
          </div>
        </div>
      </div>
      <div className="flex justify-center bg-main-color-900">
        <div className="w-[85%] flex justify-between my-10">
          <img
            src="/src/assets/logo.svg"
            alt="Prepto Logo"
            width={150}
            height={24}
          />
          <div className="flex justify-between w-1/2">
            <div className="flex items-center gap-2">
              <EnvelopeIcon className="-ml-0.5 h-7 w-7 text-white-50" />
              <div className="flex flex-col">
                <div className="font-bold text-sm text-white-50">Email</div>
                <div className="text-sm text-white-50">support@prepto.com</div>
              </div>
            </div>
            <div className="flex gap-2">
              <img src="/src/assets/LandingPage/LinkedinIcon.png" width={45} />
              <img src="/src/assets/LandingPage/InstagramIcon.png" width={45} />
              <img src="/src/assets/LandingPage/XIcon.png" width={45} />
              <img src="/src/assets/LandingPage/YouTubeIcon.png" width={45} />
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default Footer;
