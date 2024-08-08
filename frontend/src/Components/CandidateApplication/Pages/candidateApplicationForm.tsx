import { postCandidateApplication } from "@src/Components/Client/api/API";
import Button from "@src/Shared/Button/Button";
import { getQueryParameter } from "@src/Shared/Utils";
import React, { useState } from "react";

const CandidateApplicationForm: React.FC = () => {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [yearsOfExperience, setYearsOfExperience] = useState("");
  const [isSubmitted, setIsSummited] = useState(false);
  const [isResumeUploaded, setIsResumeUploaded] = useState(false);

  const handleSubmit = () => {
    setIsSummited(true);
  };

  const jobId = getQueryParameter("jobId");
  if (!jobId) {
    alert("Job ID is missing in the URL");
    return;
  }

  const handleFileUpload = async (
    event: React.ChangeEvent<HTMLInputElement>
  ) => {
    const files = event.target.files;
    if (!files || !jobId) {
      alert("Cannot upload the resume");
      setIsResumeUploaded(false);
      return;
    }
    const file = files[0];
    try {
      const response = await postCandidateApplication(jobId, file);
      console.log(response);
      if (response.result === "success") {
        alert("Resume have been successfully uploaded");
        setIsResumeUploaded(true);
      }
    } catch (error) {
      console.log("Error", error);
      alert(error);
      setIsResumeUploaded(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-white-50">
      {!isSubmitted && (
        <div className="bg-white p-8 rounded shadow-md w-full max-w-lg">
          <h2 className="text-2xl font-bold mb-6">
            Candidate Application Form
          </h2>
          <form className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700">
                Name
              </label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700">
                Email
              </label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700">
                Years of Experience
              </label>
              <input
                type="number"
                value={yearsOfExperience}
                onChange={(e) => setYearsOfExperience(e.target.value)}
                className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700">
                Resume
              </label>
              <input
                type="file"
                accept=".pdf, .doc, .docx, application/pdf, application/msword, application/vnd.openxmlformats-officedocument.wordprocessingml.document"
                onChange={handleFileUpload}
                className="mt-1 p-2 block w-full text-sm text-gray-900 border border-gray-300 rounded-lg cursor-pointer bg-white-50 focus:outline-none"
                required
              />
            </div>
            <div>
              <Button
                title="Submit"
                className="w-full flex justify-center py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
                onClick={handleSubmit}
              ></Button>
            </div>
          </form>
        </div>
      )}
      {isSubmitted && isResumeUploaded && (
        <div className="bg-white p-8 rounded shadow-md w-full max-w-lg">
          <p className="text-green-700">Application submitted successfully!</p>
        </div>
      )}
    </div>
  );
};

export default CandidateApplicationForm;
