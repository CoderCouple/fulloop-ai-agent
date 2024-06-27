// @ts-ignore

import { PhotoIcon, UserCircleIcon } from "@heroicons/react/24/solid";
import Button from "@src/Shared/Button/Button";
import { ChangeEvent, useEffect, useRef, useState } from "react";
import JoditEditor from "jodit-react";
import JobList from "./JobList";
import CandidateApplicationList from "./CandidateApplicationList";
import Stepper from "../Stepper/Stepper";

interface MainContentProps {
  selectedIcon: number;
  setSelectedIcon: (iconId: number) => void;
}

const MainContent: React.FC<MainContentProps> = ({
  selectedIcon,
  setSelectedIcon,
}) => {
  const [step, setStep] = useState(1);
  const [selectedSkills, setSelectedSkills] = useState<string[]>([]);
  const [selectedAdditionalSkills, setSelectedAdditionalSkills] = useState<
    string[]
  >([]);
  const [formOneValid, setFormOneValid] = useState(false);
  // @ts-ignore

  const [formTwoValid, setFormTwoValid] = useState(false);
  const [jobTitle, setJobTitle] = useState("");
  const [employmentType, setEmploymentType] = useState("");
  const [jobLocation, setJobLocation] = useState("");
  // @ts-ignore

  const [isFormInValid, setIsFormInValid] = useState(false);
  // @ts-ignore

  const [errorMessage, setIsErrorMessage] = useState(
    "Please fill in this field"
  );

  const [salaryType, setSalaryType] = useState("");
  const [range, setRange] = useState({ min: "", max: "" });
  const [exact, setExact] = useState("");
  const [startingAt, setStartingAt] = useState("");
  const [upTo, setUpTo] = useState("");
  const handleNextStep = () => {
    if (!formOneValid) {
      setIsFormInValid(true);
    }
    if (step === 1 && formOneValid) {
      setStep(step + 1);
    } else if (step === 2 && formTwoValid) {
      setStep(step + 1);
    }
  };
  useEffect(() => {
    // Check if all required fields are filled
    if (jobTitle !== "" && jobLocation !== "" && employmentType !== "") {
      setFormOneValid(true);
    } else {
      setFormOneValid(false);
    }
  }, [jobTitle, jobLocation, employmentType]);

  // Validation logic for Step 2

  // useEffect(() => {
  //   // Check if all required fields are filled
  //   if (contentStepTwo !== "") {
  //     setFormTwoValid(true);
  //   } else {
  //     setFormTwoValid(false);
  //   }
  // }, [contentStepTwo]);
  const skillsOptions = [
    "JavaScript",
    "React",
    "Node.js",
    "Python",
    "Java",
    "C++",
    "HTML",
    "CSS",
    "SQL",
    "NoSQL",
    "AWS",
    "Azure",
    "Docker",
    "Kubernetes",
    "Git",
    "TypeScript",
    "Machine Learning",
    "Data Structures",
    "Algorithms",
    "GraphQL",
    "REST APIs",
    "Blockchain",
    "Cybersecurity",
    "DevOps",
    "Agile Methodologies",
    "Mobile Development (iOS/Android)",
  ];
  const additionalSkills = [
    "Time Management",
    "Problem Solving",
    "Critical Thinking",
    "Communication Skills",
    "Team Collaboration",
    "Technical Documentation",
    "Presentation Skills",
    "Leadership",
    "Creativity",
    "Adaptability",
    "Customer Service",
    "Marketing",
    "Sales",
    "Business Analysis",
    "Financial Analysis",
    "Product Management",
    "Public Speaking",
    "Content Writing",
    "SEO (Search Engine Optimization)",
    "Digital Marketing",
  ];

  const handleSkillChange = (event: React.ChangeEvent<HTMLSelectElement>) => {
    const { value } = event.target;
    if (selectedSkills.length < 5 && !selectedSkills.includes(value)) {
      setSelectedSkills([...selectedSkills, value]);
    }
  };

  const removeSkill = (skill: string) => {
    setSelectedSkills(selectedSkills.filter((s) => s !== skill));
  };
  const handleAdditionalSkillChange = (
    event: React.ChangeEvent<HTMLSelectElement>
  ) => {
    const { value } = event.target;
    if (
      selectedAdditionalSkills.length < 5 &&
      !selectedAdditionalSkills.includes(value)
    ) {
      setSelectedAdditionalSkills([...selectedAdditionalSkills, value]);
    }
  };

  const removeAdditionalSkill = (skill: string) => {
    setSelectedAdditionalSkills(
      selectedAdditionalSkills.filter((s) => s !== skill)
    );
  };

  const handleSalaryTypeChange = (e: ChangeEvent<HTMLSelectElement>) => {
    setSalaryType(e.target.value);
  };

  const editor = useRef(null);
  const [content, setContent] = useState("");

  const config = {
    readonly: false,
    toolbar: true,
    toolbarSticky: false,
    height: 300,
    buttons: [
      "bold",
      "italic",
      "underline",
      "|",
      "ul",
      "ol",
      "|",
      "link",
      "source",
      // {
      //   name: "emoji",
      //   list: {
      //     grinning: "😀",
      //     smiley: "😃",
      //     laughing: "😆",
      //     blush: "😊",
      //     heart_eyes: "😍",
      //     star_struck: "🤩",
      //     kissing_heart: "😘",
      //     thinking: "🤔",
      //     sunglasses: "😎",
      //     party: "🥳",
      //     crying: "😭",
      //     angry: "😠",
      //     astonished: "😲",
      //     winking: "😉",
      //     thumbs_up: "👍",
      //     thumbs_down: "👎",
      //     clapping: "👏",
      //     folded_hands: "🙏",
      //     muscle: "💪",
      //     fire: "🔥",
      //     100: "💯",
      //     eyes: "👀",
      //     wave: "👋",
      //     rocket: "🚀",
      //   },
      // },
      "|",
    ],
    toolbarContainer: "toolbar-bottom",
    // emoji: {
    //   enableAutoComplete: true, // start with : to insert a Unicode emoji character
    //   recentCountLimit: 100, // show last 100 chosen emojis (default is 10)
    //   data: () => ({
    //     categories: ["Smileys & Emotion"],
    //     emoji: [
    //       {
    //         e: "😀",
    //         d: "grinning face",
    //         c: 0,
    //         a: ["grinning"],
    //         t: ["smile", "happy"],
    //       },
    //       {
    //         e: "😃",
    //         d: "grinning face with big eyes",
    //         c: 0,
    //         a: ["smiley"],
    //         t: ["happy", "joy", "haha"],
    //       },
    //       // ... more emojis
    //     ],
    //   }),
    // },
  };
  const config2 = {
    readonly: false,
    toolbar: true,
    toolbarSticky: false,
    height: 300,
    buttons: ["bold", "italic", "underline", "|", "ul", "ol", "|", "link", "|"],
    toolbarContainer: "toolbar-bottom",
  };

  const formPartOne = () => {
    return (
      <div>
        <form
          onSubmit={handleNextStep}
          action=""
          className="border border-gray-200 bg-white rounded-xl p-4 mt-2"
        >
          <div className="space-y-12">
            <div className="border-b border-gray-900/10 pb-12">
              <div className="border-b border-gray-200 pb-3">
                <h2 className="text-base font-semibold text-gray-900">
                  Basic Information
                </h2>
                <p className="mt-1 text-sm font-semibold text-gray-700">
                  This information will be displayed publicly
                </p>
              </div>

              {/* Job Title */}
              <div className="mb-3">
                <label
                  htmlFor="jobtitle"
                  className="block text-sm font-medium leading-6 text-gray-900 mt-2"
                >
                  Job Title <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  id="jobtitle"
                  placeholder="e.g. Software Engineer"
                  className="w-full input-field mt-1 block "
                  required
                  onChange={(e) => setJobTitle(e.target.value)}
                />
              </div>
              {isFormInValid && jobTitle === "" && (
                <p className="text-primary-500 -mt-2 mb-2 text-sm">
                  Please enter the Job Title
                </p>
              )}

              {/* Type of Employment */}
              <div className="mb-3">
                <label
                  htmlFor="employmentType"
                  className="block text-sm font-medium leading-6 text-gray-900"
                >
                  Type of Employment <span className="text-red-500">*</span>
                </label>
                <select
                  id="employmentType"
                  className="input-field-options w-full mt-1 block rounded-md shadow-sm border border-gray-100 outline-none p-2 hover:cursor-pointer"
                  required
                  onChange={(e) => setEmploymentType(e.target.value)}
                >
                  <option value="" disabled selected className="">
                    Select Employment
                  </option>

                  <option>Full-Time</option>
                  <option>Part-Time</option>
                  <option>Remote</option>
                  <option>Internship</option>
                  <option>Contract</option>
                </select>
              </div>

              {isFormInValid && employmentType === "" && (
                <p className="text-primary-500 -mt-2 mb-2 text-sm">
                  Please enter the Employment Type
                </p>
              )}

              {/* Job Location */}
              <div className="mb-3">
                <label
                  htmlFor="jobLocation"
                  className="block text-sm font-medium leading-6 text-gray-900"
                >
                  Job Location <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  id="jobLocation"
                  placeholder="e.g. San Jose, CA"
                  className="w-full input-field mt-1 block"
                  required
                  onChange={(e) => setJobLocation(e.target.value)}
                />
              </div>
              {isFormInValid && jobLocation === "" && (
                <p className="text-primary-500 -mt-2 mb-2 text-sm">
                  Please enter the Job Location
                </p>
              )}

              {/* Workplace Type */}
              <div className="flex gap-4">
                <div className="mb-4 w-1/2">
                  <label
                    htmlFor="workplaceType"
                    className="block text-sm font-medium leading-6 text-gray-900"
                  >
                    Workplace Type
                  </label>
                  <select
                    id="workplaceType"
                    className="input-field-options w-full mt-1 block rounded-md shadow-sm border border-gray-100 outline-none p-2 hover:cursor-pointer"
                  >
                    <option value="" disabled selected className="">
                      Select Workplace Type
                    </option>

                    <option>On-site</option>
                    <option>Hybrid</option>
                    <option>Remote</option>
                  </select>
                </div>
                <div className="mb-4 w-1/2">
                  <label
                    htmlFor="workplaceType"
                    className="block text-sm font-medium leading-6 text-gray-900"
                  >
                    Role
                  </label>
                  <select
                    id="workplaceType"
                    className="input-field-options w-full mt-1 block rounded-md shadow-sm border border-gray-100 outline-none p-2 hover:cursor-pointer"
                  >
                    <option value="" disabled selected className="">
                      Select Role
                    </option>

                    <option>Frontend</option>
                    <option>Backend</option>
                    <option>Full Stack</option>
                  </select>
                </div>
              </div>

              {/* Work Level and Work Experience */}
              <div className="flex gap-4">
                <div className="w-1/2">
                  <label
                    htmlFor="workLevel"
                    className="block text-sm font-medium leading-6 text-gray-900"
                  >
                    Work Level
                  </label>
                  <select
                    id="workLevel"
                    className="input-field-options w-full mt-1 block rounded-md shadow-sm border border-gray-100 outline-none p-2 hover:cursor-pointer"
                  >
                    <option value="" disabled selected className="">
                      Select Work Level
                    </option>

                    <option>Junior</option>
                    <option>Mid level</option>
                    <option>Senior</option>
                  </select>
                </div>
                <div className="w-1/2">
                  <label
                    htmlFor="workExperience"
                    className="block text-sm font-medium leading-6 text-gray-900"
                  >
                    Work Experience <span className="text-red-500"></span>
                  </label>
                  <select
                    id="workExperience"
                    className="input-field-options w-full mt-1 block rounded-md shadow-sm border border-gray-100 outline-none p-2 hover:cursor-pointer"
                  >
                    <option value="" disabled selected className="">
                      Select Experience
                    </option>

                    <option>0-1</option>
                    <option>2</option>
                    <option>3</option>
                    <option>4</option>
                    <option>5</option>
                    <option>5+</option>
                  </select>
                </div>
              </div>

              {/* Salary and Frequency */}
              <div className="flex gap-4 mt-2">
                <div className="w-1/2">
                  <label
                    htmlFor="salary"
                    className="block text-sm font-medium leading-6 text-gray-900"
                  >
                    Salary
                  </label>
                  <div className="mt-1">
                    <select
                      value={salaryType}
                      onChange={handleSalaryTypeChange}
                      className="input-field-options w-full mt-1 block rounded-md shadow-sm border border-gray-100 outline-none p-2 hover:cursor-pointer"
                    >
                      <option value="" disabled selected className="">
                        Select Salary
                      </option>
                      <option value="Range">Range</option>
                      <option value="Starting at">Starting at</option>
                      <option value="Up to">Up to</option>
                      <option value="Exact Pay">Exact Pay</option>
                    </select>
                  </div>
                  <div className="mt-2">
                    {salaryType === "Range" && (
                      <div className="flex space-x-2 items-center">
                        <input
                          type="text"
                          value={range.min}
                          onChange={(e) =>
                            setRange({ ...range, min: e.target.value })
                          }
                          className="input-field-options w-full mt-1 block rounded-md shadow-sm border border-gray-100 outline-none p-2 hover:cursor-pointer"
                          placeholder="e.g. 50,000"
                        />
                        <span>-</span>
                        <input
                          type="text"
                          value={range.max}
                          onChange={(e) =>
                            setRange({ ...range, max: e.target.value })
                          }
                          className="input-field-options w-full mt-1 block rounded-md shadow-sm border border-gray-100 outline-none p-2 hover:cursor-pointer"
                          placeholder="e.g. 100,000"
                        />
                      </div>
                    )}
                    {salaryType === "Starting at" && (
                      <input
                        type="text"
                        value={startingAt}
                        onChange={(e) => setStartingAt(e.target.value)}
                        className="input-field-options w-full mt-1 block rounded-md shadow-sm border border-gray-100 outline-none p-2 hover:cursor-pointer"
                        placeholder="e.g. 50,000"
                      />
                    )}
                    {salaryType === "Up to" && (
                      <input
                        type="text"
                        value={upTo}
                        onChange={(e) => setUpTo(e.target.value)}
                        className="input-field-options w-full mt-1 block rounded-md shadow-sm border border-gray-100 outline-none p-2 hover:cursor-pointer"
                        placeholder="e.g. 100,000"
                      />
                    )}
                    {salaryType === "Exact Pay" && (
                      <input
                        type="text"
                        value={exact}
                        onChange={(e) => setExact(e.target.value)}
                        className="input-field-options w-full mt-1 block rounded-md shadow-sm border border-gray-100 outline-none p-2 hover:cursor-pointer"
                        placeholder="e.g. 86,000"
                      />
                    )}
                  </div>
                </div>
                <div className="w-1/2">
                  <label
                    htmlFor="frequency"
                    className="block text-sm font-medium leading-6 text-gray-900"
                  >
                    Frequency
                  </label>
                  <select
                    id="frequency"
                    className="input-field-options w-full mt-1 block rounded-md shadow-sm border border-gray-100 outline-none p-2 hover:cursor-pointer"
                  >
                    <option value="" disabled selected>
                      Select Frequency
                    </option>
                    <option>Yearly</option>
                    <option>Monthly</option>
                    <option>Hourly</option>
                  </select>
                </div>
              </div>

              {/* Required Skills */}
              <div className="mb-2 mt-2">
                <label
                  htmlFor="requiredSkills"
                  className="block text-sm font-medium leading-6 text-gray-900"
                >
                  Required Skills{" "}
                  <span className="text-primary-700">
                    {" "}
                    ( Choose skills based on priority ){" "}
                  </span>
                </label>
                <div className="relative">
                  <select
                    id="requiredSkills"
                    className="input-field-options w-full mt-1 block rounded-md shadow-sm border border-gray-100 outline-none p-2 hover:cursor-pointer"
                    onChange={handleSkillChange}
                    disabled={selectedSkills.length >= 5}
                  >
                    <option value="" disabled selected>
                      Select a skill
                    </option>
                    {skillsOptions.map((skill) => (
                      <option key={skill} value={skill}>
                        {skill}
                      </option>
                    ))}
                  </select>
                  <div className="flex flex-wrap mt-2">
                    {selectedSkills.map((skill, index) => (
                      <span
                        key={index}
                        className={`flex items-center justify-center ${
                          index === 0 ? "bg-primary-700" : "bg-primary-600"
                        } rounded-full px-5 py-2 text-md text-white-50 mr-2 mt-1`}
                      >
                        {skill}
                        <button
                          type="button"
                          className="ml-2 text-primary-500 flex justify-center items-center"
                          onClick={() => removeSkill(skill)}
                        >
                          <div className="ml-1 border bg-white-50 rounded-full w-8 h-8 flex justify-center items-center hover:opacity-85 transition-all duration-300">
                            <span className="text-2xl flex mb-1.5">
                              &times;
                            </span>
                          </div>
                        </button>
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="mt-6 flex items-center justify-end gap-x-6">
            <Button
              title="Save & Next"
              className="px-3 py-2.5"
              onClick={handleNextStep}
            />
          </div>
        </form>
      </div>
    );
  };
  const formPartTwo = () => {
    return (
      <div>
        <form
          action=""
          className="border border-gray-200 bg-white rounded-xl p-4 mt-2"
        >
          <div className="space-y-12">
            <div className="border-b border-gray-900/10 pb-12">
              <div className="border-b border-gray-200 pb-3">
                <h2 className="text-base font-semibold text-gray-900">
                  Job Descriptions
                </h2>
                <p className="mt-1 text-sm font-semibold text-gray-700">
                  This information will be displayed publicly
                </p>
              </div>

              {/* Job Descriptions */}
              <div className="mb-4">
                <label
                  htmlFor="jobtitle"
                  className="block text-sm font-medium leading-6 text-gray-900 mt-3 mb-2"
                >
                  Job Description <span className="text-red-500">*</span>
                </label>
                <JoditEditor
                  ref={editor}
                  value={content}
                  config={config}
                  onBlur={(newContent) => setContent(newContent)}
                  // @ts-ignore

                  onChange={(newContent) => {}}
                />
              </div>
              {/* Job Requirement */}
              <div className="mb-4">
                <label
                  htmlFor="jobtitle"
                  className="block text-sm font-medium leading-6 text-gray-900 mt-3 mb-2"
                >
                  Job Requirement <span className="text-red-500">*</span>
                </label>
                <JoditEditor
                  ref={editor}
                  value={content}
                  config={config2}
                  onBlur={(newContent) => setContent(newContent)}
                  // @ts-ignore

                  onChange={(newContent) => {}}
                />
              </div>

              {/* Additional Skills */}
              <div className="mb-2 mt-2">
                <label
                  htmlFor="requiredSkills"
                  className="block text-sm font-medium leading-6 text-gray-900"
                >
                  Additional Skills
                </label>
                <div className="relative">
                  <select
                    id="requiredSkills"
                    className="input-field-options w-full mt-1 block rounded-md shadow-sm border border-gray-100 outline-none p-2 hover:cursor-pointer"
                    onChange={handleAdditionalSkillChange}
                    disabled={selectedAdditionalSkills.length >= 5}
                  >
                    <option value="" disabled selected>
                      Select additional skill
                    </option>
                    {additionalSkills.map((skill) => (
                      <option key={skill} value={skill}>
                        {skill}
                      </option>
                    ))}
                  </select>
                  <div className="flex flex-wrap mt-2">
                    {selectedAdditionalSkills.map((skill, index) => (
                      <span
                        key={index}
                        className="flex items-center justify-center bg-primary-700 rounded-full px-3 py-1.5 text-md text-white-50 mr-2 mt-1"
                      >
                        {skill}
                        <button
                          type="button"
                          className="ml-2 text-primary-500 flex justify-center items-center"
                          onClick={() => removeAdditionalSkill(skill)}
                        >
                          <div className="border bg-white-50 rounded-full w-8 h-8 flex justify-center items-center hover:opacity-85 transition-all duration-300">
                            <span className="text-2xl flex mb-1">&times;</span>
                          </div>
                        </button>
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="mt-6 flex items-center justify-end gap-x-6">
            <Button title="Save & Next" className="px-3 py-2.5" />
          </div>
        </form>
      </div>
    );
  };
  const renderContent = () => {
    switch (selectedIcon) {
      case 1:
        return (
          <div>
            <div>
              <JobList
                selectedIcon={selectedIcon}
                setSelectedIcon={setSelectedIcon}
              />
            </div>
          </div>
        );
      case 2:
        return (
          <div>
            <div>
              <CandidateApplicationList
                selectedIcon={selectedIcon}
                setSelectedIcon={setSelectedIcon}
              />
            </div>
          </div>
        );
      case 3:
        return (
          <div className="">
            <div>
              <div className="flex justify-between pl-4 pr-8 mt-6">
                <div className="flex justify-center items-center">
                  <h1 className="font-semibold text-xl">Post a Job</h1>
                  {/* <img
                  src="/assets/laptopUser.webp"
                  alt=""
                  className="w-12 h-12"
                /> */}
                </div>
                <div className="flex gap-4">
                  {/* <Button
                  title="Save to Draft"
                  className="bg-white-50 text-primary-800 hover:bg-primary-700 hover:text-white-50 transition-colors duration-300"
                /> */}
                  <button className="text-primary-700 border bg-white-50 rounded-md px-6 hover:bg-primary-700 hover:text-white-50 transition-all duration-300">
                    Save to Draft
                  </button>
                  <Button title="Publish" />
                </div>
              </div>
              <div className="rounded-xl bg-white-50 border custom__width px-10 py-6 mt-6 mx-3">
                <Stepper currentStep={step} setStep={setStep} />

                {step === 1 && formPartOne()}
                {step === 2 && formPartTwo()}
              </div>
            </div>
          </div>
        );
      case 4:
        return <div>Content for Icon 4</div>;
      default:
        return <div>Select an icon</div>;
    }
  };
  return (
    // <div className=" w-full flex-grow p-4 bg-gradient-to-b from-primary-200 to-white-100 custom__height--jd">
    <div className=" w-full flex-grow px-2 custom__height--jd">
      {renderContent()}
    </div>
  );
};

export default MainContent;
