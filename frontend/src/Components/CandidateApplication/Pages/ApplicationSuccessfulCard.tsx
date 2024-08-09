import Button from "@src/Shared/Button/Button";
import { fontSizes } from "@src/Shared/fontSizes";
import React from "react";
import { useNavigate } from "react-router-dom";

const ApplicationSuccessfulCard: React.FC = () => {
  const navigate = useNavigate();
  return (
    <div className="flex flex-col items-center justify-center  bg-green-50">
      <div className="bg-white-50 ml-6">
        <h1
          className={`${fontSizes["heading-4"]} text-center font-semibold text-primary-900 mb-4`}
        >
          Application Successful!
        </h1>
        <p
          className={`${fontSizes["heading-6"]} text-wrap text-gray-700 text-center`}
        >
          Thank you for applying. We have received your application and will
          review it shortly.
        </p>
        <div className="flex justify-center mt-4">
          <Button
            title="Go to Homepage"
            className="text-white-50 bg-primary-900"
            onClick={() => navigate("/")}
          ></Button>
        </div>
      </div>
    </div>
  );
};

export default ApplicationSuccessfulCard;
