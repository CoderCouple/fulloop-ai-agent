import React from "react";

interface StepperProps {
  currentStep: number;
  setStep: (step: number) => void;
}

const Stepper: React.FC<StepperProps> = ({ currentStep, setStep }) => {
  const steps = [
    { number: 1, label: "Step 1" },
    { number: 2, label: "Step 2" },
    { number: 3, label: "Step 3" },
  ];

  return (
    <div className="flex justify-around mb-6">
      {steps.map((step) => (
        <div
          key={step.number}
          onClick={() => setStep(step.number)}
          className={`cursor-pointer p-2 rounded-md ${
            currentStep === step.number
              ? "bg-blue-500 text-white"
              : "bg-gray-200"
          }`}
        >
          {step.label}
        </div>
      ))}
    </div>
  );
};

export default Stepper;
