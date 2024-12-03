import { EnvelopeIcon, PhoneIcon } from "@heroicons/react/24/outline";

interface ProfileInfoViewProps {
  name: string;
  workExperience: string[];
  skills: string[];
  email: string;
  phone: string;
  workExperienceYears: string;
}

const ProfileInfoView = ({
  name,
  workExperience,
  skills,
  email,
  phone,
  workExperienceYears,
}: ProfileInfoViewProps) => {
  return (
    <div className="mx-3 mt-3 bg-white-50 rounded-lg shadow-md overflow-hidden">
      <div className="flex justify-between">
        <div className="p-6 flex ">
          <div className="flex items-center">
            <div className="h-16 w-16 rounded-full bg-gray-200 flex items-center justify-center">
              <svg
                className="h-8 w-8 text-gray-400"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"
                />
              </svg>
            </div>
            <div className="ml-4">
              <h2 className="text-xl font-bold text-gray-800">{name}</h2>
              <p className="text-gray-600 text-sm">Software Engineer</p>
              <p className="text-sm mt-4">
                {workExperienceYears}+ years of experience
              </p>
            </div>
          </div>
          <div className="ml-16">
            <div className="flex flex-col gap-2">
              <div>
                <p className="text-sm font-medium text-gray-500">
                  Previous Experience
                </p>
                <div className="flex gap-1">
                  {workExperience.map((company) => (
                    <div className="inline-flex items-center px-2.5 py-0.5 rounded-xl text-xs font-medium bg-primary-100 text-primary-900">
                      {company}
                    </div>
                  ))}
                </div>
              </div>
              <div>
                <p className="text-sm font-medium text-gray-500">Expertise</p>
                <div className="flex gap-1">
                  {skills.map((company) => (
                    <div className="inline-flex items-center px-2.5 py-0.5 rounded-xl text-xs font-medium bg-primary-100 text-primary-900">
                      {company}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
        <div className="mt-6 mr-6">
          <div className="flex flex-col gap-2">
            <div className="flex items-center  gap-2">
              <EnvelopeIcon className="w-5 h-5 text-gray-500" />
              <p className="text-gray-800">{email}</p>
            </div>
            <div className="flex items-center  gap-2">
              <PhoneIcon className="w-5 h-5 text-gray-500" />
              <p className="text-gray-800">+1 {phone}</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProfileInfoView;
