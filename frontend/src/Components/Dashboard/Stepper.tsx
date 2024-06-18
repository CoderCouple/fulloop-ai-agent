import React from 'react';

interface SideBarProps {
  currentStep: number; 
  setStep: (iconId: number) => void;
}

const Stepper: React.FC<SideBarProps> = ({ currentStep, setStep }) => {
  const steps = [
    { id: 1, title: "Step 1/3", description: "Job Information", icon: "/assets/step1.svg" },
    { id: 2, title: "Step 2/3", description: "Job Description", icon: "/assets/step2.svg" },
    { id: 3, title: "Step 3/3", description: "Summary & Review", icon: "/assets/step3.svg" },
  ];

  return (
    <div className="flex justify-around border border-gray-300 bg-white rounded-xl py-3">
      {steps.map((step, index) => (
        <React.Fragment key={step.id}>
          <div
            className={`w-3/12 flex items-center cursor-pointer hover:bg-gray-100 transition-colors duration-200 ease-in-out px-4`}
            onClick={() => setStep(step.id)}
          >
            <div className={`flex justify-center items-center ${currentStep === step.id ? "bg-primary-700" : "bg-gray-200"} rounded-full w-12 h-12`}>
              <img src={step.icon} alt={step.title} />
            </div>
            <div className="ml-4">
              <h3 className={`${currentStep === step.id ? "text-primary-700" : "text-gray-500"}`}>{step.title}</h3>
              <h3 className="font-semibold">{step.description}</h3>
            </div>
          </div>
          {index < steps.length - 1 && (
            <div className="flex items-center">
              <img src="/assets/divider.svg" alt="Divider" />
            </div>
          )}
        </React.Fragment>
      ))}
    </div>
  );
}

export default Stepper;


