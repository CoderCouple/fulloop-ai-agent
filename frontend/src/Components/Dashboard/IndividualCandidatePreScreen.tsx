import "@react-pdf-viewer/core/lib/styles/index.css";
import "@react-pdf-viewer/default-layout/lib/styles/index.css";
import "react-circular-progressbar/dist/styles.css";

// const tabs = [
//   { name: "Overall", value: "Overall" },
//   { name: "Pre Screen", value: "PreScreen" },
//   { name: "Coding", value: "Coding" },
//   { name: "Resume", value: "Resume" },
// ];

// const comparisonTabs = [
//   { name: "Overall", value: "Overall" },
//   { name: "Pre Screen", value: "PreScreen" },
//   { name: "Coding", value: "Coding" },
//   { name: "Resume", value: "Resume" },
// ];

const IndividualCandidatePreScreen = () => {
  // const [selectedIcon, setSelectedIcon] = useState(1);
  // const [activeTab, setActiveTab] = useState("Overall");
  // const [activeComparisonTab, setActiveComparisonTab] = useState("Overall");

  return (
    <div>
      <div className="bg-white-50 rounded-lg p-4 mb-4 ">
        <div className="flex justify-between items-start mb-2 ">
          <div>
            <h2 className="text-lg font-semibold ">
              Question 1:{" "}
              <span className="font-normal text-gray-700">
                Can you describe a project where you leveraged both frontend and
                backend technologies? Specifically, how did you integrate React
                and TypeScript on the frontend with backend services?
              </span>
            </h2>
            <p className="mt-6">
              <span className="font-bold">Answer:</span> Can you describe a
              project where you leveraged both frontend and backend
              technologies? Specifically, how did you integrate React and
              TypeScript on the frontend with backend services?
            </p>
          </div>
          <div className="flex items-center mr-1 ml-10 space-x-6">
            <div className="text-center">
              <div className="text-2xl font-bold text-red-600">20%</div>
              <div className="text-sm text-gray-600">Score</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-gray-600">5%</div>
              <div className="text-sm text-gray-600">Weightage</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-gray-600">01</div>
              <div className="text-sm text-gray-600">Weight</div>
            </div>
          </div>
        </div>

        <div className="mt-6 mb-4">
          <h3 className="text-md font-semibold text-blue-700">
            AI Question 1 (a):{" "}
            <span className="font-normal text-gray-700">
              Can you describe a project where you leveraged both frontend and
              backend technologies? Specifically, how did you integrate React
              and TypeScript on the frontend with backend services?
            </span>
          </h3>
          <p className="mt-4 mb-6">
            <span className="font-bold">Answer:</span> Can you describe a
            project where you leveraged both frontend and backend technologies?
            Specifically, how did you integrate React and TypeScript on the
            frontend with backend services?
          </p>
        </div>

        <div className="mt-4 mb-2">
          <p className="text-gray-500">
            <span className="font-bold">Remark:</span> Lorem Ipsum is simply
            dummy text of the printing and typesetting industry.
          </p>
        </div>
      </div>

      <div className="bg-white-50 rounded-lg p-4 mb-4 ">
        <div className="flex justify-between items-start mb-2 ">
          <div>
            <h2 className="text-lg font-semibold ">
              Question 2:{" "}
              <span className="font-normal text-gray-700">
                Can you describe a project where you leveraged both frontend and
                backend technologies? Specifically, how did you integrate React
                and TypeScript on the frontend with backend services?
              </span>
            </h2>
            <p className="mt-6">
              <span className="font-bold">Answer:</span> Can you describe a
              project where you leveraged both frontend and backend
              technologies? Specifically, how did you integrate React and
              TypeScript on the frontend with backend services?
            </p>
          </div>
          <div className="flex items-center mr-1 ml-10 space-x-6">
            <div className="text-center">
              <div className="text-2xl font-bold text-red-600">20%</div>
              <div className="text-sm text-gray-600">Score</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-gray-600">5%</div>
              <div className="text-sm text-gray-600">Weightage</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-gray-600">01</div>
              <div className="text-sm text-gray-600">Weight</div>
            </div>
          </div>
        </div>

        <div className="mt-6 mb-4">
          <h3 className="text-md font-semibold text-blue-700">
            AI Question 2 (a):{" "}
            <span className="font-normal text-gray-700">
              Can you describe a project where you leveraged both frontend and
              backend technologies? Specifically, how did you integrate React
              and TypeScript on the frontend with backend services?
            </span>
          </h3>
          <p className="mt-4 mb-6">
            <span className="font-bold">Answer:</span> Can you describe a
            project where you leveraged both frontend and backend technologies?
            Specifically, how did you integrate React and TypeScript on the
            frontend with backend services?
          </p>
        </div>

        <div className="mt-4 mb-2">
          <p className="text-gray-500">
            <span className="font-bold">Remark:</span> Lorem Ipsum is simply
            dummy text of the printing and typesetting industry.
          </p>
        </div>
      </div>
    </div>
  );
};

export default IndividualCandidatePreScreen;
