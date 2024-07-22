import { useEffect, useRef, useState } from "react";
import { postBulkUpload } from "../../api/API";
import { B2BRootState } from "../../b2bStore";
import { useSelector } from "react-redux";

const FileUpload = (updateFileUploadCount: (count: number) => void) => {
    const [isOpen, setIsOpen] = useState(false);
    const [bulkUploadFileId, setBulkUploadFileId] = useState<string | null>(null);
    const dropdownRef = useRef<HTMLDivElement>(null);
    const fileInputRef = useRef<HTMLInputElement | null>(null);
    const selectedJobId = useSelector((state: B2BRootState) => state.candidateSummary.jobId)
    
    const toggleBulkUploadDropdown = () => {
      setBulkUploadFileId((prevJobId) => (prevJobId === selectedJobId ? null : selectedJobId));
      setIsOpen(!isOpen);
    };
  
    const handleBulkUpload = async (
      event: React.ChangeEvent<HTMLInputElement>
    ) => {
      const files = event.target.files;
      if (!files || !bulkUploadFileId) {
        alert("Cannot upload files");
        return;
      }
      try {
        const response = await postBulkUpload(bulkUploadFileId, files);
        console.log(response);
        if (response.result === "success") {
          alert("Files have been successfully uploaded");
          updateFileUploadCount(files.length);
        }
      } catch (error) {
        console.log("Error", error);
        alert(error);
      } finally {
        // Reset state after upload
        setBulkUploadFileId(null);
        setIsOpen(false);
        // Clear the file input value to allow re-upload of the same file
        if (fileInputRef.current) {
          fileInputRef.current.value = "";
        }
      }
    };
  
    const handleFileUploadClick = () => {
      if (fileInputRef.current) {
        fileInputRef.current.click();
      }
    };
  
    useEffect(() => {
      const handleClickOutside = (event: MouseEvent) => {
        if (
          dropdownRef.current &&
          !dropdownRef.current.contains(event.target as Node)
        ) {
          setIsOpen(false);
          setBulkUploadFileId(null);
        }
      };
      document.addEventListener("mousedown", handleClickOutside);
      return () => {
        document.removeEventListener("mousedown", handleClickOutside);
      };
    }, []);

  

  return {
    handleFileUploadClick,
    handleBulkUpload,
    toggleBulkUploadDropdown,
    isOpen,
    bulkUploadFileId,
    dropdownRef,
    fileInputRef,
    setBulkUploadFileId
  };
};

export default FileUpload;
