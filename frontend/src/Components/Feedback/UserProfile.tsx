interface Project {
  name: string;
  initials: string;
  href: string;
  members: number;
  bgColor: string;
}

const projects: Project[] = [
  {
    name: "Graph API",
    initials: "GA",
    href: "#",
    members: 16,
    bgColor: "bg-pink-600",
  },
  {
    name: "Component Design",
    initials: "CD",
    href: "#",
    members: 12,
    bgColor: "bg-purple-600",
  },
  {
    name: "Templates",
    initials: "T",
    href: "#",
    members: 16,
    bgColor: "bg-yellow-500",
  },
  {
    name: "React Components",
    initials: "RC",
    href: "#",
    members: 8,
    bgColor: "bg-green-500",
  },
];

const UserProfile = () => {
  return (
    <div className="flex min-w-fit">
      <div className="flex h-[30rem] w-5/10 rounded-lg bg-red-700 p-5 shadow-lg">
        <div className="flex flex-col pt-5 h-3/5 w-full justify-center items-center rounded-lg bg-red-100">
          <img
            className="w-4/5 h-4/5 rounded-full"
            src="https://gravatar.com/avatar/df3669997d0b73724ccd55b4cb3b31d2?s=800&d=mp&r=x"
            alt="Profile"
          />
          <div className="bg-white-50 relative top-[20%] h-14 w-4/5 flex items-center justify-center rounded-lg">
            <p className="font-mono font-bold text-2xl">Sunil</p>
          </div>
          <div>Ci</div>
        </div>
      </div>
    </div>
  );
};

export default UserProfile;
