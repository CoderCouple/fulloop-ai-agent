import Transcript from "./Transcript";
import UserProfile from "./UserProfile";

export default function Feedback() {
  return (
    <div className="w-full p-8">
      <div className="shadow sm:rounded-3xl w-full p-6 gap-2 flex bg-white-50 flex-col">
        <UserProfile
          profileImageUrl="https://gravatar.com/avatar/df3669997d0b73724ccd55b4cb3b31d2?s=800&d=mp&r=x"
          name="Sunil"
          percentage={50}
          status="done"
        />
        <Transcript />
      </div>
    </div>
  );
}
