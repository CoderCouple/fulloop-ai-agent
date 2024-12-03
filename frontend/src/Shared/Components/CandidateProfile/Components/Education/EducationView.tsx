const EDUCATION_DATA = [
  {
    institution: "University of California, Los Angeles",
    degree: "B.S. Computer Science",
    duration: "2016 - 2020",
    description:
      "Relevant courses included Data Structures and Algorithms, Computer Organization and Architecture, and Artificial Intelligence.",
    location: "Los Angeles, CA",
  },
];

const EducationView = () => {
  return (
    <div className="mx-3 mt-2 bg-white-50 rounded-lg shadow-md overflow-hidden">
      <div className="px-4 py-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center">
          <h2 className="text-xl font-semibold text-gray-900 mb-4">
            Education
          </h2>
          <div className="flex items-end gap-2 mb-4">
            <span className="text-5xl font-semibold text-green-500">8</span>
            <span className="text-gray-500 mb-1">/</span>
            <span className="text-gray-500 text-2xl">10</span>
          </div>
        </div>

        <div className="space-y-6">
          {EDUCATION_DATA.map((education) => (
            <div className="flex justify-between">
              <div className="flex-grow">
                <div className="mb-1">
                  <h3 className="text-lg font-medium text-gray-900">
                    {education.institution}
                  </h3>
                  <div className="flex items-center gap-2">
                    <p className="text-primary-600 text-sm">
                      {education.location}
                    </p>
                    <div className="h-1 w-1 bg-primary-600 rounded-full" />
                    <p className="text-primary-600 text-sm">
                      {education.degree}
                    </p>
                  </div>
                </div>
                <p className="text-gray-700 mt-2 text-sm">
                  {education.description}
                </p>
              </div>
              <div className="text-sm whitespace-nowrap ml-4 font-medium">
                {education.duration}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default EducationView;
