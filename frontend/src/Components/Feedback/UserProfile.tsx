
interface UserProfileProps {
  profileImageUrl: string;
  name: string;
  percentage: number;
  status: String
}


const UserProfile: React.FC<UserProfileProps> = ({ profileImageUrl="https://gravatar.com/avatar/df3669997d0b73724ccd55b4cb3b31d2?s=800&d=mp&r=x", name="Sunil", percentage, status}) => {
  return (
    <div className="flex min-w-fit">
      <div className="flex h-[30rem] w-5/10 rounded-lg bg-red-700 p-5 shadow-lg">
        <div className="flex flex-col pt-5 h-3/5 w-full justify-center items-center rounded-lg bg-red-100">
          <img
            className="w-4/5 h-4/5 rounded-full"
            src={profileImageUrl}
            alt={"Profile Image " + percentage + status}
          />
          <div className="bg-white-50 relative top-[20%] h-14 w-4/5 flex items-center justify-center rounded-lg">
            <p className="font-mono font-bold text-2xl">{name}</p>
          </div>
          <div>Ci</div>
        </div>
      </div>
    </div>
  );
};

export default UserProfile;
