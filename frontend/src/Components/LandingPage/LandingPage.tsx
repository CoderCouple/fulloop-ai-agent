import Button from "@src/Shared/Button/Button";
import WelcomeToPrepto from "./WelcomeToPrepto";
import QuickStart from "./QuickStart";
import PreptorIntros from "./PreptorIntros";
import Footer from "./Footer";

const navigation = [
  {
    name: "Home",
    href: "#",
  },
];

const LandingPage = () => {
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
                src="/src/assets/logo.svg"
                alt="Prepto Logo"
                width={150}
                height={24}
              />
            </a>
          </div>
          <div className="flex gap-x-12">
            {navigation.map((item) => (
              <a
                key={item.name}
                href={item.href}
                className="text-base font-semibold leading-6 text-gray-900"
              >
                {item.name}
              </a>
            ))}
          </div>
          <div className="flex flex-1 justify-end">
            <a href="/sign-in">
              <Button title="Sign in" />
            </a>
          </div>
        </nav>
      </header>
      <WelcomeToPrepto />
      <QuickStart />
      <PreptorIntros />
      <Footer />
    </div>
  );
};

export default LandingPage;
