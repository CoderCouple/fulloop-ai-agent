import { Status_To_Text } from "@src/Shared/const";
import CircularProgressBar from "./CircularPreogressBar";
import { IRootState } from "@src/app/store";
import { useSelector } from "react-redux";

export interface UserProfileProps {
  percentage: number;
  status: string;
}

const UserProfile: React.FC<UserProfileProps> = ({ percentage, status }) => {
  const user = useSelector((state: IRootState) => state.user);
  return (
    <div className="flex min-w-fit">
      <div className="flex flex-col h-[30rem] w-5/10 rounded-lg bg-red-700 p-5 shadow-lg">
        <div className="flex flex-col pt-5 h-3/5 w-full justify-center items-center rounded-lg bg-red-100">
          <img
            className="w-4/5 h-4/5 rounded-full"
            src={user.profilePic}
            width={50}
            height={50}
            alt={"Profile Image " + percentage + status}
          />
          <div className="bg-white-50 relative top-[10%] h-14 w-4/5 flex items-center justify-center rounded-lg">
            <p className="font-mono font-bold text-2xl">
              {user.name.split(" ")[0]}
            </p>
          </div>
        </div>
        <div className="pt-10 justify-center items-center mx-auto">
          <CircularProgressBar
            value={percentage}
            hireStatus={Status_To_Text[status]}
          ></CircularProgressBar>
        </div>
      </div>
    </div>
  );
};

export default UserProfile;
