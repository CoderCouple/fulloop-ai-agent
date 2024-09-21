import React, { useState } from "react";
import { CheckCircleIcon } from "@heroicons/react/20/solid";

interface ResumeUploadCardProps {
  onFileUpload: (file: File) => void;
  placeHolderName?: String;
}

const ResumeUploadCard: React.FC<ResumeUploadCardProps> = ({
  onFileUpload,
  placeHolderName = "File",
}) => {
  const [dragActive, setDragActive] = useState(false);
  const [uploadedFileName, setUploadedFileName] = useState<string | null>(null);

  const handleFileUpload = async (file: File) => {
    if (!file) {
      alert("Cannot upload the resume");
      return;
    } else {
      setUploadedFileName(file.name);
      onFileUpload(file);
      alert(`${placeHolderName} uploaded successfully`);
    }
  };

  const handleFileChange = async (
    event: React.ChangeEvent<HTMLInputElement>
  ) => {
    const files = event.target.files;
    if (files && files.length > 0) {
      await handleFileUpload(files[0]);
    }
  };

  const handleDragOver = (event: React.DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    setDragActive(true);
  };

  const handleDragLeave = (event: React.DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    setDragActive(false);
  };

  const handleDrop = async (event: React.DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    setDragActive(false);
    const files = event.dataTransfer.files;
    if (files && files.length > 0) {
      await handleFileUpload(files[0]);
    }
  };

  return (
    <div
      className={`mt-1 h-full flex items-center justify-center px-6 pt-5 pb-6 border-2 border-gray-300 border-dashed rounded-md ${
        dragActive ? "border-primary-900" : ""
      }`}
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}>
      <div className="space-y-1 text-center">
        {!uploadedFileName && (
          <label htmlFor="file-upload">
            <svg
              className="mx-auto h-12 w-12 text-gray-400"
              stroke="currentColor"
              fill="none"
              viewBox="0 0 48 48"
              aria-hidden="true">
              <path
                d="M28 8h-8v12H6v8h12v12h8V28h12v-8H28V8z"
                strokeWidth={2}
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </label>
        )}
        {uploadedFileName && (
          <p className="text-gray-500">
            <span className="flex">
              <CheckCircleIcon className="h-8 w-8 text-green-600" />
              <span className="mt-2 ml-1">{uploadedFileName}</span>
            </span>
          </p>
        )}
        <div className="flex text-sm text-gray-600">
          <label
            htmlFor="file-upload"
            className="relative cursor-pointer bg-white-50 rounded-md font-medium text-primary-900 hover:text-primary-900">
            <span>Upload {placeHolderName}</span>
            <input
              id="file-upload"
              name="file-upload"
              type="file"
              accept=".pdf, .doc, .docx"
              onChange={handleFileChange}
              className="sr-only"
              required
            />
          </label>
          <p className="pl-1">or drag and drop here</p>
        </div>
        <p className="text-gray-500">PDF, DOC, DOCX up to 5MB</p>
      </div>
    </div>
  );
};

export default ResumeUploadCard;
