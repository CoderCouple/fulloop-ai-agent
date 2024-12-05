import React, { useState, useEffect } from "react";
import clsx from "clsx";
import { fontSizes } from "@src/Shared/fontSizes";
import FileUploadCard from "@src/Shared/FileUploadCard/FileUploadCard";
import Button from "@src/Shared/Button/Button";
import { z } from "zod";
import { useSelector } from "react-redux";
import { IRootState } from "@src/store/store";
import {
  postCandidateResume,
  updateJobId,
} from "@src/Components/Candidate/common/API";
import useNavigation from "@src/Components/Candidate/common/Navigation/Navigation";
import { useNavigate } from "react-router-dom";

type FormField = {
  id: keyof FormDataType;
  label: string;
  type: string;
  placeholder?: string;
  required: boolean;
  options?: string[];
};

type FormDataType = {
  fullName: string;
  email: string;
  phoneNumber: string;
  jobRole: string;
  workPlaceType: string;
  level: string;
  github?: string;
  linkedin?: string;
};

type RightSectionProps = {
  candidateId: string;
  jobId: string;
  setLoading: (loading: boolean) => void;
};

const CandidateForm: React.FC<RightSectionProps> = ({
  candidateId,
  jobId,
  setLoading,
}) => {
  const navigate = useNavigate();
  const { navigateToCandidateProfile } = useNavigation();
  const jobDetails = useSelector((state: IRootState) => state.job.jobDetails);
  const [selectedJobId, setSelectedJobId] = useState<string>(jobId);
  const [formData, setFormData] = useState<FormDataType>({
    fullName: "",
    email: "",
    phoneNumber: "",
    jobRole: "",
    workPlaceType: "",
    level: "",
    github: "",
    linkedin: "",
  });
  const [cv, setCV] = useState<File | null>(null);
  const [errors, setErrors] = useState<{ [key: string]: string }>({});
  const [availableLevels, setAvailableLevels] = useState<string[]>([]);

  const formFields: FormField[] = [
    {
      id: "fullName",
      label: "Full Name",
      type: "text",
      placeholder: "",
      required: true,
    },
    {
      id: "email",
      label: "Email",
      type: "email",
      placeholder: "",
      required: true,
    },
    {
      id: "phoneNumber",
      label: "Phone Number",
      type: "text",
      placeholder: "",
      required: true,
    },
    {
      id: "jobRole",
      label: "Job Role",
      type: "select",
      options: ["Software Developer", "UI/UX Designer", "Project Manager"],
      required: true,
    },
    {
      id: "level",
      label: "Level",
      type: "select",
      options: ["Mid-Level", "Senior-Level", "Entry-Level"],
      required: true,
    },
    {
      id: "workPlaceType",
      label: "Work Place Type",
      type: "select",
      options: ["Remote", "On-site", "Hybrid"],
      required: true,
    },
    {
      id: "github",
      label: "GitHub",
      type: "text",
      placeholder: "Enter your GitHub profile URL",
      required: false,
    },
    {
      id: "linkedin",
      label: "LinkedIn",
      type: "text",
      placeholder: "Enter your LinkedIn profile URL",
      required: false,
    },
  ];

  const formSchema = z.object({
    fullName: z.string().min(1, "Full Name is required"),
    email: z.string().email("Invalid email address"),
    phoneNumber: z.string().regex(/^\d{10}$/, "Invalid phone number"),
    jobRole: z.string().min(1, "Job Role is required"),
    workPlaceType: z.string().min(1, "Work Place Type is required"),
    level: z.string().min(1, "Job Level is required"),
    github: z.string().url("Invalid URL").optional(),
    linkedin: z.string().url("Invalid URL").optional(),
  });

  useEffect(() => {
    if (jobDetails.length > 0) {
      const job = jobDetails[0];
      setFormData((prevFormData) => ({
        ...prevFormData,
        jobRole: job.title,
        workPlaceType: formData.workPlaceType,
        level: formData.level,
      }));
    }
  }, [jobDetails]);

  const handleFileUpload = async (file: File) => {
    setCV(file);
  };

  const handleInputChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>
  ) => {
    const { name, value } = e.target;
    const updatedFormData = {
      ...formData,
      [name]: value,
      ...(name === "jobRole" && { level: "" }),
    };

    setFormData(updatedFormData);

    if (name === "jobRole") {
      const levels = jobDetails
        .filter((job) => job.title === value)
        .map((job) => job.workLevel);
      setAvailableLevels([...new Set(levels)]);
    }

    const selectedJob = jobDetails.find(
      (job) =>
        job.title === updatedFormData.jobRole &&
        job.workLevel === updatedFormData.level
    );

    const selectJobId = selectedJob ? selectedJob.jobId : "";
    if (selectJobId) {
      navigate(`?jobId=${selectedJobId}&candidateId=${candidateId}`);
    }
    setSelectedJobId(selectJobId);
    const fieldName = name as keyof typeof formSchema.shape;
    try {
      formSchema.shape[fieldName].parse(value);
      setErrors((prevErrors) => ({ ...prevErrors, [fieldName]: "" }));
    } catch (error) {
      if (error instanceof z.ZodError) {
        setErrors((prevErrors) => ({
          ...prevErrors,
          [fieldName]: (error as z.ZodError).errors[0].message,
        }));
      }
    }
  };

  const validateRequiredFields = (
    formData: FormDataType,
    formFields: FormField[]
  ) => {
    const newErrors: { [key: string]: string } = {};

    formFields.forEach((field) => {
      const fieldName = field.id;
      if (field.required && !formData[fieldName]) {
        newErrors[fieldName] = `${field.label} is required`;
      }
    });

    return newErrors;
  };

  const handleCvSubmit = async () => {
    try {
      const validationErrors = validateRequiredFields(formData, formFields);
      if (Object.keys(validationErrors).length > 0) {
        setErrors(validationErrors);
        return;
      }

      setErrors({});

      if (cv && candidateId) {
        setLoading(true);
        await postCandidateResume(selectedJobId, candidateId, cv, formData);
        await updateJobId(selectedJobId, candidateId);
        setLoading(false);
        navigateToCandidateProfile(selectedJobId, candidateId);
      }
    } catch (error) {
      if (error instanceof z.ZodError) {
        const fieldErrors = error.errors.reduce((acc, curr) => {
          acc[curr.path[0]] = curr.message;
          return acc;
        }, {} as { [key: string]: string });
        setErrors(fieldErrors);
      }
    }
  };

  return (
    <div>
      <div className="bg-white-50 rounded-lg p-10 min-h-[72vh]">
        <p className={clsx(fontSizes["heading-4"], "font-bold mb-8")}>
          Please enter your information
        </p>
        <form className="space-y-6">
          <div className="grid grid-cols-2 gap-8">
            {formFields.map((field, index) => (
              <div key={index} className="flex-1">
                <label
                  className={clsx(
                    fontSizes["heading-5"],
                    `font-medium text-gray-700`
                  )}>
                  {field.label}
                </label>
                {field.type === "select" && field.label === "Job Role" && (
                  <select
                    name="jobRole"
                    value={formData.jobRole}
                    className={clsx(
                      fontSizes["heading-6"],
                      "mt-1 p-1.5 block w-full border border-gray-300 rounded-md focus:ring-primary-800 focus:outline-none focus:border-primary-800"
                    )}
                    onChange={handleInputChange}
                    required={field.required}>
                    <option value="">Select Job Role</option>
                    {[...new Set(jobDetails.map((job) => job.title))].map(
                      (option, idx) => (
                        <option
                          key={idx}
                          value={option}
                          className={clsx(fontSizes["heading-6"])}>
                          {option}
                        </option>
                      )
                    )}
                  </select>
                )}
                {field.type === "select" && field.label === "Level" && (
                  <select
                    name="level"
                    value={formData.level}
                    className={clsx(
                      fontSizes["heading-6"],
                      "mt-1 p-1.5 block w-full border border-gray-300 rounded-md focus:ring-primary-800 focus:outline-none focus:border-primary-800"
                    )}
                    onChange={handleInputChange}
                    required={field.required}
                    disabled={!formData.jobRole}>
                    <option value="">Select Level</option>
                    {availableLevels.map((option, idx) => (
                      <option
                        key={idx}
                        value={option}
                        className={clsx(fontSizes["heading-6"])}>
                        {option}
                      </option>
                    ))}
                  </select>
                )}
                {field.type === "select" &&
                  field.label === "Work Place Type" && (
                    <select
                      name="workPlaceType"
                      value={formData.workPlaceType}
                      className={clsx(
                        fontSizes["heading-6"],
                        "mt-1 p-1.5 block w-full border border-gray-300 rounded-md focus:ring-primary-800 focus:outline-none focus:border-primary-800"
                      )}
                      onChange={handleInputChange}
                      required={field.required}>
                      <option value="">Select Work Place Type</option>
                      {field.options &&
                        field.options.map((option, idx) => (
                          <option
                            key={idx}
                            value={option}
                            className={clsx(fontSizes["heading-6"])}>
                            {option}
                          </option>
                        ))}
                    </select>
                  )}
                {field.type !== "select" && (
                  <input
                    type={field.type}
                    name={field.id}
                    className={clsx(
                      fontSizes["heading-6"],
                      "mt-1 p-1.5 block w-full border border-gray-300 rounded-md focus:ring-primary-800 focus:outline-none focus:border-primary-800"
                    )}
                    placeholder={field.placeholder}
                    onChange={handleInputChange}
                    required={field.required}
                  />
                )}
                {errors[field.id] && (
                  <p className="text-red-500 text-sm mt-1">
                    {errors[field.id]}
                  </p>
                )}
              </div>
            ))}
          </div>
          <div>
            <label
              className={clsx(
                fontSizes["heading-5"],
                "block font-medium text-gray-700 mt-8 mb-1"
              )}>
              Upload Your CV
            </label>
            <div>
              <FileUploadCard
                onFileUpload={handleFileUpload}
                placeHolderName={"CV"}
              />
            </div>
          </div>
          <div className="flex justify-center mt-6">
            <Button
              title="Submit"
              className="w-1/5 py-3 px-4 rounded flex items-center justify-center"
              onClick={handleCvSubmit}
              disabled={!cv}
            />
          </div>
        </form>
      </div>
    </div>
  );
};

export default CandidateForm;
