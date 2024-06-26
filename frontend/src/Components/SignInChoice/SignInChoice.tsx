  // @ts-ignore

import Button from "@src/Shared/Button/Button";
import { useDispatch } from "react-redux";
import { useNavigate } from "react-router-dom";
import { setUserType } from "@src/app/features/userTypeSlice";

const SignInChoice = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch();

  const handleUserChoice = (userType: string) => {
    localStorage.setItem("userType", userType);
    dispatch(setUserType(userType));
    navigate("/sign-in");
  };

  return (
    <div className="flex flex-col items-center justify-center h-screen">
      <div className="p-28 bg-white-50 rounded-xl flex flex-col justify-center items-center">
        <img src="/assets/prepto_logo.svg" alt="" className="w-1/3 my-10" />
        <h1 className="mb-14 text-3xl">Sign In As</h1>
        <div className="flex space-x-8">
          {/* <button
          onClick={() => navigate("/user-sign-in")}
          className="px-4 py-2 bg-blue-500 text-white rounded"
          >
          I am a User
          </button> */}
          <div
            onClick={() => handleUserChoice("candidate")}
            className="mx-4 flex flex-col items-center justify-center px-12 py-24 bg-primary-500 text-white-50 rounded-lg shadow-md hover:bg-primary-700 cursor-pointer transition duration-300"
          >
            {/* <div className="text-4xl mb-2">
              <i className="fas fa-user-graduate"></i>
            </div> */}
            <div className="text-lg font-semibold">I am a <span className="font-bold">Candidate</span></div>
          </div>
          
          <div
            onClick={() => handleUserChoice("client")}
            className="flex flex-col items-center justify-center px-16 py-24 bg-green-500 text-white-50 rounded-lg shadow-md hover:bg-green-600 cursor-pointer transition duration-300"
          >
            {/* <div className="text-4xl mb-2">
              <i className="fas fa-briefcase"></i>
            </div> */}
            <div className="text-lg font-semibold">I am a <span className="font-bold">Client</span></div>
          </div>
          
        </div>
      </div>
    </div>
  );
};

export default SignInChoice;
