import { BuildingOfficeIcon, UserIcon } from "@heroicons/react/24/outline";
import { setUserType } from "@src/store/features/userTypeSlice";
import { useDispatch } from "react-redux";
import { useNavigate } from "react-router-dom";

const SignInChoice = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch();

  const handleUserChoice = (userType: string) => {
    localStorage.setItem("userType", userType);
    dispatch(setUserType(userType));
    navigate("/sign-in");
  };

  return (
    <div className="relative flex flex-col items-center justify-center h-screen bg-white-50">
      <div className="absolute top-0 left-0 right-0 bottom-0 flex items-center justify-center">
        <img
          src="/assets/sign-in-choice-background-pattern.png"
          alt="background"
          className="w-3/4 max-sm:w-full h-full object-cover"
        />
      </div>
      <div className="relative w-11/12 md:w-2/5 p-8 md:p-16 bg-white-50 rounded-xl shadow-lg flex flex-col items-center">
        <img
          src="/assets/fulloop_final_logo.png"
          alt="Fulloop Logo"
          className="w-20 md:w-40 mb-6"
        />
        <h1 className="mb-4 text-xl md:text-2xl font-semibold">Sign In As</h1>
        <p className="mb-8 text-sm md:text-base text-gray-500 text-center">
          Welcome back! Please enter your details.
        </p>
        <div className="flex flex-col md:flex-row gap-4 justify-center items-center">
          <div
            onClick={() => handleUserChoice("candidate")}
            className="flex flex-col items-center justify-center px-4 py-4 md:py-6 bg-white-50 rounded-lg shadow-md hover:bg-white-100 cursor-pointer transition duration-300"
          >
            <div className="w-10 h-10 md:w-12 md:h-12 flex items-center justify-center mb-4">
              <UserIcon className="text-primary-900 bg-primary-100 shadow-lg rounded-xl p-2" />
            </div>
            <div className="text-sm max-sm:px-3 md:text-lg font-semibold text-center">
              I am <span className="font-semibold">Candidate</span>
            </div>
          </div>
          <div
            onClick={() => handleUserChoice("client")}
            className="flex flex-col items-center justify-center px-4 py-4 md:px-8 md:py-6 rounded-lg shadow-md hover:bg-white-100 cursor-pointer transition duration-300"
          >
            <div className="w-10 h-10 md:w-12 md:h-12 flex items-center justify-center bg-primary-100 shadow-md rounded-xl mb-4">
              <BuildingOfficeIcon className="text-primary-900 p-2" />
            </div>
            <div className="text-sm max-sm:px-6 max-sm:py-1 md:text-lg font-semibold text-center">
              I am <span className="font-semibold">Client</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SignInChoice;
