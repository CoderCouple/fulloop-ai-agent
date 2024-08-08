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
    <div className="flex flex-col items-center justify-center h-screen">
      <div className="p-28 bg-white-50 rounded-xl flex flex-col justify-center items-center">
        <img
          src="/assets/fulloop_final_logo.png"
          alt=""
          className="w-1/3 my-10"
        />
        <h1 className="mb-14 text-3xl">Sign In As</h1>
        <div className="flex gap-8 justify-center flex-col sm:flex-row items-center">
          {/* <button
          onClick={() => navigate("/user-sign-in")}
          className="px-4 py-2 bg-blue-500 text-white rounded"
          >
          I am a User
          </button> */}
          <div
            onClick={() => handleUserChoice("candidate")}
            className="sm:mx-4 mx-0 flex flex-col items-center justify-center px-16 sm:px-12 py-24 bg-primary-500 text-white-50 rounded-lg shadow-md hover:bg-primary-700 cursor-pointer transition duration-300"
          >
            {/* <div className="text-4xl mb-2">
              <i className="fas fa-user-graduate"></i>
            </div> */}
            <div className="text-lg font-semibold text-center">
              I am a <span className="font-bold">Candidate</span>
            </div>
          </div>

          <div
            onClick={() => handleUserChoice("client")}
            className="flex flex-col items-center justify-center px-16 py-24 bg-green-500 text-white-50 rounded-lg shadow-md hover:bg-green-600 cursor-pointer transition duration-300"
          >
            {/* <div className="text-4xl mb-2">
              <i className="fas fa-briefcase"></i>
            </div> */}
            <div className="text-lg font-semibold text-center">
              I am a <span className="font-bold">Client</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SignInChoice;
