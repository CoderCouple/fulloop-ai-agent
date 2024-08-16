import React from "react";
import {
  CANDIDATE_STATUS,
  CANDIDATE_STATUS_MENU_OPTIONS,
  statusOptions,
} from "@src/Components/Client/Common/Enums";
import EllipsisMenuButton from "@src/Shared/EllipsisMenu/EllipsisMenuButton";
import { updateCandidateStatusApi } from "@src/Components/Client/api/API";
import { findCandidateStatusKey } from "@src/Components/Client/Common/Utils";
import {
  ClipboardDocumentCheckIcon,
  CodeBracketIcon,
  DocumentMagnifyingGlassIcon,
  StarIcon,
  XCircleIcon,
} from "@heroicons/react/20/solid";
import { updateCandidateStatus } from "@src/Components/Client/Store/candidateSummarySlice";
import { useDispatch } from "react-redux";
import { B2BAppDispatch } from "@src/Components/Client/b2bStore";

interface ChangeCandidateStatusEllipsisButtonProps {
  jobId?: string;
  candidateId: string;
  currentStatus: CANDIDATE_STATUS;
}

const ChangeCandidateStatusEllipsisButton: React.FC<
  ChangeCandidateStatusEllipsisButtonProps
> = ({ jobId, candidateId, currentStatus }) => {
  const dispatch = useDispatch<B2BAppDispatch>();

  const handleStatusSelect = async (status: CANDIDATE_STATUS) => {
    const statusKey = findCandidateStatusKey(status);
    if (jobId && candidateId && statusKey) {
      await updateCandidateStatusApi(jobId, [candidateId], statusKey);
      dispatch(updateCandidateStatus({ candidateId, status: statusKey }));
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
      default:
        return null;
    }
  };

  return (
    <div>
      <EllipsisMenuButton
        options={(statusOptions[currentStatus] as CANDIDATE_STATUS[]) || []}
        onSelect={handleStatusSelect}
        formatOption={(status: CANDIDATE_STATUS) => status}
        getIconForOption={getIconForOption}
      />
    </div>
  );
};

export default ChangeCandidateStatusEllipsisButton;
