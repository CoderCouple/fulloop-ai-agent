import { Status_To_Text } from "@src/Shared/const";
import CircularProgressBar, {
} from "./CircularPreogressBar";

export interface UserProfileProps {
  profileImageUrl: string;
  name: string;
  percentage: number;
  status: string;
}

<<<<<<< HEAD
=======
const val: CircularProgressBarProps = {
  value: 70,
  hireStatus: "Weak Hire",
};

>>>>>>> 4211f5a (Preptor v2)
const UserProfile: React.FC<UserProfileProps> = ({
  profileImageUrl = "/assets/feedback/profile/profile.svg",
  name = "Sunil",
  percentage,
  status,
}) => {
  return (
    <div className="flex min-w-fit">
      <div className="flex flex-col h-[30rem] w-5/10 rounded-lg bg-red-700 p-5 shadow-lg">
        <div className="flex flex-col pt-5 h-3/5 w-full justify-center items-center rounded-lg bg-red-100">
          <img
            className="w-4/5 h-4/5 rounded-full"
            src={profileImageUrl}
            width={50}
            height={50}
            alt={"Profile Image " + percentage + status}
          />
          <div className="bg-white-50 relative top-[10%] h-14 w-4/5 flex items-center justify-center rounded-lg">
            <p className="font-mono font-bold text-2xl">{name}</p>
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
