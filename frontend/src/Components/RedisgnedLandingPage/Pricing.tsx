import { useEffect, useState } from "react";
import { RadioGroup } from "@headlessui/react";
import { CheckIcon } from "@heroicons/react/20/solid";
import clsx from "clsx";
import PopupModal from "../Client/Common/Modal/PopupModal";

const frequencies = [
  { value: "monthly", label: "Monthly", priceSuffix: "/month" },
  { value: "annually", label: "Annually", priceSuffix: "/year" },
];
const tiers = [
  {
    name: "Freelancer",
    id: "tier-freelancer",
    href: "#",
    price: { monthly: "$15", annually: "$144" },
    description: "The essentials to provide your best work for clients.",
    features: [
      "5 products",
      "Up to 1,000 subscribers",
      "Basic analytics",
      "48-hour support response time",
      "Option 5",
      "Option 6",
    ],
    mostPopular: false,
  },
  {
    name: "Startup",
    id: "tier-startup",
    href: "#",
    price: { monthly: "$30", annually: "$288" },
    description: "A plan that scales with your rapidly growing business.",
    features: [
      "25 products",
      "Up to 10,000 subscribers",
      "Advanced analytics",
      "24-hour support response time",
      "Marketing automations",
      "Option 6",
    ],
    mostPopular: true,
  },
  {
    name: "Enterprise",
    id: "tier-enterprise",
    href: "#",
    price: { monthly: "$60", annually: "$576" },
    description: "Dedicated support and infrastructure for your company.",
    features: [
      "Unlimited products",
      "Unlimited subscribers",
      "Advanced analytics",
      "1-hour, dedicated support response time",
      "Marketing automations",
      "Custom reporting tools",
    ],
    mostPopular: false,
  },
];

function PricingCards() {
  const [frequency, setFrequency] = useState(frequencies[0]);
  const [selectedTier, setSelectedTier] = useState("tier-startup");

  const [isModalOpen, setIsModalOpen] = useState<boolean>(false);
  const openModal = () => {
    setIsModalOpen(true);
    setSelectedTier("tier-startup");
  };
  const closeModal = () => {
    setIsModalOpen(false);
    setSelectedTier("tier-startup");
  };

  const handleContactClick = () => {
    window.location.href =
      "mailto:support@prepto.com?subject=I%20want%20to%20know%20more.";
  };

  useEffect(() => {
      setSelectedTier("tier-startup");
  }, []);

  return (
    <div className="bg-white-50 py-24 sm:py-32">
      <div className="mx-auto max-w-7xl px-6 lg:px-8">
        <div className="mx-auto max-w-4xl text-center">
          <h2 className="text-base font-semibold leading-7 text-indigo-600">
            Pricing
          </h2>
          <p className="mt-2 text-4xl font-bold tracking-tight text-gray-900 sm:text-5xl">
            Pricing plans for teams of&nbsp;all&nbsp;sizes
          </p>
        </div>
        <p className="mx-auto mt-6 max-w-2xl text-center text-lg leading-8 text-gray-600">
          Choose an affordable plan that’s packed with the best features for
          engaging your audience, creating customer loyalty, and driving sales.
        </p>
        <div className="mt-16 flex justify-center">
          <fieldset aria-label="Payment frequency">
            <RadioGroup
              value={frequency}
              onChange={setFrequency}
              className="grid grid-cols-2 gap-x-1 rounded-full p-1 text-center text-xs font-semibold leading-5 ring-1 ring-inset ring-black-400"
            >
              {frequencies.map((option) => (
                <RadioGroup.Option
                  key={option.value}
                  value={option}
                  className={({ checked }) =>
                    clsx(
                      "cursor-pointer rounded-full px-2.5 py-1",
                      checked ? "bg-indigo-600 text-white-50" : "text-gray-500"
                    )
                  }
                >
                  {option.label}
                </RadioGroup.Option>
              ))}
            </RadioGroup>
          </fieldset>
        </div>
        <div className="isolate mx-auto mt-10 grid max-w-md grid-cols-1 gap-8 lg:mx-0 lg:max-w-none lg:grid-cols-3">
          {tiers.map((tier) => (
            <button
              key={tier.id}
              onClick={() => setSelectedTier(tier.id)}
              className={clsx(
                selectedTier === tier.id
                  ? "ring-2 ring-indigo-600"
                  : "ring-1 ring-black-400",
                "rounded-3xl p-8 xl:p-10 text-left"
              )}
            >
              <div className="flex items-center justify-between gap-x-4">
                <h3
                  id={tier.id}
                  className={clsx(
                    tier.mostPopular ? "text-indigo-600" : "text-gray-900",
                    "text-lg font-semibold leading-8"
                  )}
                >
                  {tier.name}
                </h3>
                {tier.mostPopular ? (
                  <p className="rounded-full bg-indigo-600/10 px-2.5 py-1 text-xs font-semibold leading-5 text-indigo-600">
                    Most popular
                  </p>
                ) : null}
              </div>
              <div className="mt-4">
                <p className="text-sm leading-6 text-gray-600">
                  {tier.description}
                </p>
                <p className="mt-6 flex items-baseline gap-x-1">
                  <span className="text-4xl font-bold tracking-tight text-gray-900">
                    {tier.price[frequency.value as "monthly" | "annually"]}
                  </span>
                  <span className="text-sm font-semibold leading-6 text-gray-600">
                    {frequency.priceSuffix}
                  </span>
                </p>
                {/* <div onClick={openModal}> */}

                <button
                  onClick={openModal}
                  className={`${
                    selectedTier === tier.id
                      ? "bg-indigo-600 text-white-50 shadow-sm hover:bg-indigo-500"
                      : "bg-white text-indigo-600 ring-1 ring-inset ring-indigo-200 hover:ring-indigo-300"
                  } w-full mt-6 block rounded-md px-3 py-2 text-center text-sm font-semibold leading-6 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600`}
                >
                  Request Pricing
                </button>

                <PopupModal
                  isOpen={isModalOpen}
                  onClose={closeModal}
                  title="Request Pricing"
                />
                {/* </div> */}

                <ul
                  role="list"
                  className="mt-8 space-y-3 text-sm leading-6 text-gray-600 xl:mt-10"
                >
                  {tier.features.map((feature) => (
                    <li key={feature} className="flex gap-x-3">
                      <CheckIcon
                        aria-hidden="true"
                        className="h-6 w-5 flex-none text-indigo-600"
                      />
                      {feature}
                    </li>
                  ))}
                </ul>
              </div>
            </button>
          ))}
        </div>
      </div>
      <div className="mx-auto max-w-7xl px-6 lg:px-8 mt-16">
        <div className="bg-primary-100 rounded-lg p-6 sm:p-8">
          <div className="md:flex justify-start">
            <h3 className="text-2xl font-bold text-gray-900 mb-4 flex justify-start mr-auto">
              Start your journey into the Loop. Now.
            </h3>
            <button
              onClick={handleContactClick}
              className="bg-indigo-600 text-white-50 py-2 px-4 rounded font-semibold hover:bg-indigo-500"
            >
              Contact Us
            </button>
          </div>
          <p className="text-gray-700 mb-2 mt-2">
            Save your employees time & accelerate the hiring process by joining
            Loopers. Join the revolution of AI interviews <br /> for smarter and
            seamless hiring.
          </p>
        </div>
      </div>
    </div>
  );
}

export default PricingCards;
