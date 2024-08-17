import React from "react";
import {
  CANDIDATE_STATUS,
  CANDIDATE_STATUS_MENU_OPTIONS,
  statusOptions,
} from "@src/Components/Client/Common/Enums";
import EllipsisMenuButton from "@src/Shared/EllipsisMenu/EllipsisMenuButton";
import {
  fetchResume,
  updateCandidateStatusApi,
} from "@src/Components/Client/api/API";
import { findCandidateStatusKey } from "@src/Components/Client/Common/Utils";
import {
  ChatBubbleLeftRightIcon,
  ClipboardDocumentCheckIcon,
  CodeBracketIcon,
  DocumentMagnifyingGlassIcon,
  FolderOpenIcon,
  StarIcon,
  XCircleIcon,
} from "@heroicons/react/20/solid";
import { updateCandidateStatus } from "@src/Components/Client/Store/candidateSummarySlice";
import { useDispatch } from "react-redux";
import { B2BAppDispatch } from "@src/Components/Client/b2bStore";
import { useNavigate } from "react-router-dom";
import { PATHS } from "@src/Shared/const";

interface ChangeCandidateStatusEllipsisButtonProps {
  jobId?: string;
  candidateId: string;
  currentStatus: CANDIDATE_STATUS;
}

const ChangeCandidateStatusEllipsisButton: React.FC<
  ChangeCandidateStatusEllipsisButtonProps
> = ({ jobId, candidateId, currentStatus }) => {
  const dispatch = useDispatch<B2BAppDispatch>();
  const navigate = useNavigate();

  const navigateToPreScreenCopilot = () => {
    navigate(
      `${PATHS.PRESCREEN_INTERVIEW}/?jobId=${jobId}&candidateId=${candidateId}`
    );
  };

  const getCandidateResume = async () => {
    try {
      if (jobId && candidateId) {
        const response = await fetchResume(candidateId, jobId);
        window.open(response.data.result.preSignedUrl, "_blank");
      }
    } catch (error) {
      console.log(error);
      throw new Error("Failed to get resume url");
    }
  };

  const handleStatusSelect = async (status: CANDIDATE_STATUS_MENU_OPTIONS) => {
    if (status === CANDIDATE_STATUS_MENU_OPTIONS.START_COPILOT_INTERVIEW) {
      navigateToPreScreenCopilot();
    } else if (status === CANDIDATE_STATUS_MENU_OPTIONS.VIEW_RESUME) {
      getCandidateResume();
    } else {
      const statusKey = findCandidateStatusKey(status);
      if (jobId && candidateId && statusKey) {
        await updateCandidateStatusApi(jobId, [candidateId], statusKey);
        dispatch(updateCandidateStatus({ candidateId, status: statusKey }));
      }
    }
  };

  const getIconForOption = (option: string): React.ElementType | null => {
    switch (option) {
      case CANDIDATE_STATUS_MENU_OPTIONS.RESUME_REVIEWED:
        return DocumentMagnifyingGlassIcon;
      case CANDIDATE_STATUS_MENU_OPTIONS.PRE_SCREEN_REQUESTED:
        return ClipboardDocumentCheckIcon;
      case CANDIDATE_STATUS_MENU_OPTIONS.CODING_INTERVIEW_REQUESTED:
        return CodeBracketIcon;
      case CANDIDATE_STATUS_MENU_OPTIONS.SHORTLISTED:
        return StarIcon;
      case CANDIDATE_STATUS_MENU_OPTIONS.REJECTED:
        return XCircleIcon;
      case CANDIDATE_STATUS_MENU_OPTIONS.START_COPILOT_INTERVIEW:
        return ChatBubbleLeftRightIcon;
      case CANDIDATE_STATUS_MENU_OPTIONS.VIEW_RESUME:
        return FolderOpenIcon;
      default:
        return null;
    }
  };

  return (
    <div>
      <EllipsisMenuButton
        options={
          (statusOptions[currentStatus] as CANDIDATE_STATUS_MENU_OPTIONS[]) ||
          []
        }
        onSelect={handleStatusSelect}
        formatOption={(status: CANDIDATE_STATUS_MENU_OPTIONS) => status}
        getIconForOption={getIconForOption}
      />
    </div>
  );
};

export default ChangeCandidateStatusEllipsisButton;
