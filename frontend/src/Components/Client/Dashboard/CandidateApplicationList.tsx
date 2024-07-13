import { SelectChangeEvent } from "@mui/material/Select";
import {
  Modal,
  Box,
  Button,
  TextField,
  RadioGroup,
  FormControlLabel,
  Radio,
  Select,
  MenuItem,
  FormControl,
} from "@mui/material";
import { MagnifyingGlassIcon } from "@heroicons/react/24/outline";
import React, { useEffect, useState } from "react";
import { useSelector, useDispatch } from "react-redux";
// import CodingTab from "./CodingTab";
import {
  fetchCandidateSummary,
  generateCodingScores,
  generatePreScreenScores,
  generateResumeScores,
} from "../api/API";
import ResumeTab from "./ResumeTab";
import { B2BRootState } from "../b2bStore";
import OverallTab from "./OverallTab";
import PrescreeningTab from "./PrescreeningTab";
import CodingTab from "./CodingTab";
import { setCandidateSummaries } from "../Store/candidateSummarySlice";
import { useTabPermissions } from "./WhiteList/Permission";
import { filterAndSortCandidates } from "./FilterSort/FilterAndSort";
import ShortlistedTab from "./CandidateApplicationListTabs/ShortlistedTab";
import RejectedTab from "./CandidateApplicationListTabs/RejectedTab";

interface CandidateApplicationListProps {
  selectedIcon?: number;
  setSelectedIcon?: (iconId: number) => void;
}

interface FilterModalProps {
  open: boolean;
  onClose: () => void;
  onApply: (filterConfig: FilterConfig) => void;
  onClear: () => void;
  scoreType: SortableKeys;
}

type SortableKeys =
  | "resumeScore"
  | "preScreenScore"
  | "interviewScore"
  | "overallScore";

const ITEMS_PER_PAGE = 10;

interface FilterConfig {
  condition: string;
  conditionValue: string;
  conditionValue2: string;
  sortOrder: string;
  scoreType: SortableKeys;
}

const FilterModal: React.FC<FilterModalProps> = ({
  open,
  onClose,
  onApply,
  onClear,
  scoreType,
}) => {
  const [condition, setCondition] = useState<string>("No Condition");
  const [conditionValue, setConditionValue] = useState<string>("");
  const [conditionValue2, setConditionValue2] = useState<string>("");
  const [sortOrder, setSortOrder] = useState<string>("ascending");

  const handleConditionChange = (event: SelectChangeEvent<string>) => {
    setCondition(event.target.value as string);
    setConditionValue("");
    setConditionValue2("");
  };

  const handleApply = () => {
    onApply({
      condition,
      conditionValue,
      conditionValue2,
      sortOrder,
      scoreType,
    });
  };

  const handleClear = () => {
    setCondition("No Condition");
    setConditionValue("");
    setConditionValue2("");
    setSortOrder("ascending");
    onClear();
  };

  return (
    <Modal open={open} onClose={onClose} className="top-12">
      <Box
        sx={{
          width: 400,
          padding: 4,
          margin: "auto",
          marginTop: "12%",
          backgroundColor: "white",
          borderRadius: 2,
          top: "10%",
        }}
      >
        <h2>Filter and Sort Options</h2>
        <FormControl fullWidth margin="normal">
          <p className="mb-1">Condition</p>
          <Select value={condition} onChange={handleConditionChange}>
            <MenuItem value="No Condition">No Condition</MenuItem>
            <MenuItem value="==">== equal to</MenuItem>
            <MenuItem value="!=">!= not equal to</MenuItem>
            <MenuItem value=">">{">"} greater than</MenuItem>
            <MenuItem value=">=">{">="} greater than or equal to</MenuItem>
            <MenuItem value="<">{"<"}less than</MenuItem>
            <MenuItem value="<=">{"<="} less than or equal to</MenuItem>
            <MenuItem value="between">between</MenuItem>
          </Select>
        </FormControl>
        {condition !== "No Condition" && condition !== "between" && (
          <TextField
            fullWidth
            margin="normal"
            label="Value"
            value={conditionValue}
            onChange={(e) => setConditionValue(e.target.value)}
          />
        )}
        {condition === "between" && (
          <Box
            sx={{ display: "flex", justifyContent: "space-between", gap: 2 }}
          >
            <TextField
              fullWidth
              margin="normal"
              label="From"
              value={conditionValue}
              onChange={(e) => setConditionValue(e.target.value)}
            />
            <TextField
              fullWidth
              margin="normal"
              label="To"
              value={conditionValue2}
              onChange={(e) => setConditionValue2(e.target.value)}
            />
          </Box>
        )}
        <FormControl component="fieldset" margin="normal">
          <RadioGroup
            row
            value={sortOrder}
            onChange={(e) => setSortOrder(e.target.value)}
          >
            <FormControlLabel
              value="ascending"
              control={<Radio />}
              label="Ascending"
            />
            <FormControlLabel
              value="descending"
              control={<Radio />}
              label="Descending"
            />
          </RadioGroup>
        </FormControl>
        <Box
          sx={{
            display: "flex",
            justifyContent: "space-between",
            marginTop: 2,
          }}
        >
          <Button variant="contained" color="secondary" onClick={handleClear}>
            Clear
          </Button>
          {/* <Button variant="contained" className="bg-primary-700 text-white" color="primary" onClick={handleApply}>Apply</Button> */}
          <button
            className="bg-primary-700 text-white-50 rounded-md px-5 py-1.5 flex justify-center items-center hover:bg-primary-500 transition duration-300"
            onClick={handleApply}
          >
            <span className="-mt-0.5">APPLY</span>
          </button>
          <Button variant="outlined" onClick={onClose}>
            Cancel
          </Button>
        </Box>
      </Box>
    </Modal>
  );
};

const CandidateApplicationList: React.FC<
  CandidateApplicationListProps
> = ({}) => {
  const usersData = [
    {
      id: 1,
      name: "Abhishek Gautam",
      email: "abhishek@gmail.com",
      userImage: "/assets/users/user1.jpg",
      jobTitle: "Software Engineer",
      resumeScore: 6,
      preScreenScore: 8,
      interviewScore: 7,
      overallScore: 7,
      status: "Applied",
      resumePath: "/assets/resume/Abhishek Gautam.pdf",
      jDScore: 9,
      education: 8,
      workExperienceScore: 4,
      certifications: 4,
      workExperience: "4 years",
      highestDegree: "B.A",
    },
    {
      id: 2,
      name: "Aayush Bagrecha",
      email: "ayush@gmail.com",
      userImage: "",
      jobTitle: "Data Analyst",
      resumeScore: 9,
      preScreenScore: 9,
      interviewScore: 8,
      overallScore: 9,
      status: "Resume_Reviewed",
      resumePath: "/assets/resume/Aayush Bagrecha.pdf",
      jDScore: 9,
      education: 9,
      workExperienceScore: 7,
      certifications: 8,
      workExperience: "4 years",
      highestDegree: "B.A",
    },
    {
      id: 4,
      name: "Prakhyat Kulkarni",
      email: "Prakhyat@gmail.com",
      userImage: "/assets/users/user2.webp",
      jobTitle: "Project Manager",
      resumeScore: 7,
      preScreenScore: 6,
      interviewScore: 8,
      overallScore: 7,
      status: "Coding",
      resumePath: "/assets/resume/Prakhyat Kulkarni.pdf",
      jDScore: 7,
      education: 6,
      workExperienceScore: 5,
      certifications: 8,
      workExperience: "4 years",
      highestDegree: "B.A",
    },
    {
      id: 5,
      name: "Sarah Davis",
      email: "sarah.davis@gmail.com",
      userImage: "/assets/users/user8.jpeg",
      jobTitle: "Graphic Designer",
      resumeScore: 8,
      preScreenScore: 9,
      interviewScore: 6,
      overallScore: 8,
      status: "Resume_Reviewed",
      resumePath: "/assets/resume/Aman Gupta.pdf",
      jDScore: 9,
      education: 7,
      workExperienceScore: 8,
      certifications: 6,
      workExperience: "2 years",
      highestDegree: "M.Sc",
    },
    {
      id: 6,
      name: "David Wilson",
      email: "david.wilson@gmail.com",
      userImage: "",
      jobTitle: "DevOps Engineer",
      resumeScore: 6,
      preScreenScore: 4,
      interviewScore: 5,
      overallScore: 5,
      status: "Resume_Reviewed",
      resumePath: "/assets/resume/Aman Gupta.pdf",
      jDScore: 7,
      education: 8,
      workExperienceScore: 2,
      certifications: 8,
      workExperience: "3 years",
      highestDegree: "B.Tech",
    },
    {
      id: 8,
      name: "Bob Smith",
      email: "bob.smith@gmail.com",
      userImage: "",
      jobTitle: "Frontend Developer",
      resumeScore: 7,
      preScreenScore: 6,
      interviewScore: 6,
      overallScore: 6,
      status: "Resume_Reviewed",
      resumePath: "/assets/resume/Aman Gupta.pdf",
      jDScore: 8,
      education: 7,
      workExperienceScore: 5,
      certifications: 5,
      workExperience: "3 years",
      highestDegree: "B.Sc. Information Technology",
    },
    {
      id: 10,
      name: "Dave Brown",
      email: "dave.brown@gmail.com",
      userImage: "",
      jobTitle: "DevOps Engineer",
      resumeScore: 6,
      preScreenScore: 5,
      interviewScore: 5,
      overallScore: 5,
      status: "Resume_Reviewed",
      resumePath: "/assets/resume/Aman Gupta.pdf",
      jDScore: 7,
      education: 6,
      workExperienceScore: 4,
      certifications: 6,
      workExperience: "2 years",
      highestDegree: "B.Tech",
    },
    {
      id: 11,
      name: "Eve Davis",
      email: "eve.davis@gmail.com",
      userImage: "",
      jobTitle: "Data Scientist",
      resumeScore: 10,
      preScreenScore: 9,
      interviewScore: 10,
      overallScore: 10,
      status: "Resume_Reviewed",
      resumePath: "/assets/resume/Aman Gupta.pdf",
      jDScore: 10,
      education: 10,
      workExperienceScore: 10,
      certifications: 9,
      workExperience: "6 years",
      highestDegree: "Ph.D. Data Science",
    },
    {
      id: 12,
      name: "Frank Miller",
      email: "frank.miller@gmail.com",
      userImage: "",
      jobTitle: "Security Analyst",
      resumeScore: 7,
      preScreenScore: 6,
      interviewScore: 7,
      overallScore: 7,
      status: "Resume_Reviewed",
      resumePath: "/assets/resume/Aman Gupta.pdf",
      jDScore: 8,
      education: 7,
      workExperienceScore: 6,
      certifications: 8,
      workExperience: "4 years",
      highestDegree: "M.Sc. Cyber Security",
    },
  ];
  const client_redux = useSelector((state: B2BRootState) => state.client);
  const job_id = useSelector(
    (state: B2BRootState) => state.candidateSummary.jobId
  );
  const dispatch = useDispatch();
  const { canViewResume, canViewPrescreen, canViewCoding, canViewOverall } =
    useTabPermissions();

  const initialTab = canViewOverall ? "Overall" : "Resume";
  const [activeTab, setActiveTab] = useState(initialTab);

  useEffect(() => {
    setCandidateSummaries(client_redux.candidateSummaries);
    filterAndSortCandidates(
      dispatch,
      client_redux.candidateSummaries,
      "relevanceToJD",
      "No Condition",
      "",
      "",
      "ascending"
    );
    refreshScores();
  }, [client_redux, activeTab]);

  const [users, setUsers] = useState(usersData);
  // @ts-ignore

  const [openModal, setOpenModal] = useState(false);
  // @ts-ignore

  const [currentPage, setCurrentPage] = useState(1);
  // @ts-ignore

  const itemsPerPage = 10;
  // @ts-ignore

  const totalPages = Math.ceil(users.length / itemsPerPage);

  const startIndex = (currentPage - 1) * ITEMS_PER_PAGE;
  const endIndex = startIndex + ITEMS_PER_PAGE;
  // @ts-ignore

  const currentPageData = usersData.slice(startIndex, endIndex);
  // @ts-ignore

  const [selectedScoreType, setSelectedScoreType] =
    useState<SortableKeys>("resumeScore");
  // @ts-ignore

  // @ts-ignore

  const handleOpenModal = (scoreType: SortableKeys) => {
    setSelectedScoreType(scoreType);
    setOpenModal(true);
  };
  const tabs = [
    { label: "Overall", value: "Overall", canView: canViewOverall },
    { label: "Resume", value: "Resume", canView: canViewResume },
    { label: "Prescreening", value: "Prescreening", canView: canViewPrescreen },
    { label: "Coding", value: "Coding", canView: canViewCoding },
    { label: "Shortlisted", value: "Shortlisted", canView: canViewResume },
    { label: "Rejected", value: "Rejected", canView: canViewResume },
  ];

  const filteredTabs = tabs.filter((tab) => tab.canView);
  // @ts-ignore

  const sortUsers = (key: SortableKeys) => {
    let direction: "ascending" | "descending" = "ascending";
    // if (sortConfig.key === key && sortConfig.direction === "ascending") {
    //   direction = "descending";
    // }

    const sortedUsers = [...users].sort((a, b) => {
      if (a[key] < b[key]) {
        return direction === "ascending" ? -1 : 1;
      }
      if (a[key] > b[key]) {
        return direction === "ascending" ? 1 : -1;
      }
      return 0;
    });

    setUsers(sortedUsers);
    // setSortConfig({ key, direction });
  };
  // @ts-ignore
  const [filterConfig, setFilterConfig] = useState<FilterConfig>({
    condition: "No Condition",
    conditionValue: "",
    conditionValue2: "",
    sortOrder: "ascending",
    scoreType: "resumeScore",
  });

  useEffect(() => {
    handleSortAndFilter(filterConfig);
  }, [filterConfig]);

  let filteredUsers = [...usersData];
  const handleSortAndFilter = ({
    condition,
    conditionValue,
    conditionValue2,
    sortOrder,
    scoreType,
  }: FilterConfig) => {
    if (condition !== "No Condition") {
      filteredUsers = filteredUsers.filter((user) => {
        //   const value = user[sortConfig.key as keyof User];
        let numericValue = user.resumeScore;
        if (scoreType === "resumeScore") {
          numericValue = user.resumeScore;
          filteredUsers.sort((a, b) => {
            return sortOrder === "ascending"
              ? a.resumeScore - b.resumeScore
              : b.resumeScore - a.resumeScore;
          });
        } else if (scoreType === "preScreenScore") {
          numericValue = user.preScreenScore;
          filteredUsers.sort((a, b) => {
            return sortOrder === "ascending"
              ? a.preScreenScore - b.preScreenScore
              : b.preScreenScore - a.preScreenScore;
          });
        } else if (scoreType === "interviewScore") {
          numericValue = user.interviewScore;
          filteredUsers.sort((a, b) => {
            return sortOrder === "ascending"
              ? a.interviewScore - b.interviewScore
              : b.interviewScore - a.interviewScore;
          });
        } else if (scoreType === "overallScore") {
          numericValue = user.overallScore;
          filteredUsers.sort((a, b) => {
            return sortOrder === "ascending"
              ? a.overallScore - b.overallScore
              : b.overallScore - a.overallScore;
          });
        }
        //   const numericValue = user.resumeScore;
        switch (condition) {
          case "==":
            return numericValue === Number(conditionValue);
          case "!=":
            return numericValue !== Number(conditionValue);
          case ">":
            return numericValue > Number(conditionValue);
          case ">=":
            return numericValue >= Number(conditionValue);
          case "<":
            return numericValue < Number(conditionValue);
          case "<=":
            return numericValue <= Number(conditionValue);
          case "between":
            return (
              numericValue >= Number(conditionValue) &&
              numericValue <= Number(conditionValue2)
            );
          default:
            return true;
        }
      });
    }

    filteredUsers.sort((a, b) => {
      return sortOrder === "ascending"
        ? a.resumeScore - b.resumeScore
        : b.resumeScore - a.resumeScore;
    });

    setUsers(filteredUsers);

    setOpenModal(false);
  };
  // @ts-ignore

  const handleDeleteUser = (userId: number) => {
    // @ts-ignore

    const updatedUsers = users.filter((user) => user.id !== userId);
    setUsers(updatedUsers);
  };
  // @ts-ignore

  const paginatedUsers = users.slice(
    // @ts-ignore

    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

  // @ts-ignore

  const overallScore = (score: number | null) => {
    if (score === null || score === undefined) {
      return <span className="text-gray-500">-</span>;
    }
    const formattedScore =
      score < 10 ? score.toString().padStart(2, "0") : score.toString();

    if (score < 5)
      return (
        <span className="text-red-500">
          {/* <NoSymbolIcon className="w-6 h-6 inline mr-1" />{" "} */}
          <span className="text-lg font-semibold">{formattedScore}</span>
        </span>
      );
    if (score <= 8)
      return (
        <span className="text-yellow-500">
          {/* <BoltIcon className="w-6 h-6 inline mr-1" />{" "} */}
          <span className="text-lg font-semibold">{formattedScore}</span>
        </span>
      );
    return (
      <span className="text-green-500 flex items-center">
        {/* <CheckBadgeIcon className="w-6 h-6 inline mr-1" />{" "} */}
        <span className="text-lg font-semibold ml-1">{formattedScore}</span>
      </span>
    );
  };
  // @ts-ignore

  const renderStatus = (status: string) => {
    let bgColor, textColor;
    switch (status) {
      case "Applied":
        bgColor = "bg-green-100";
        textColor = "text-green-500";
        break;
      case "Resume_eviewed":
        bgColor = "bg-pruple-100";
        textColor = "text-pruple-500";
        break;
      case "Coding":
      case "Prescreen":
      case "In Progress":
        bgColor = "bg-blue-300";
        textColor = "text-white-50";
        break;
      case "Rejected":
        bgColor = "bg-red-100";
        textColor = "text-red-500";
        break;
      default:
        bgColor = "bg-gray-100";
        textColor = "text-gray-500";
    }
    return (
      <div className="flex items-center">
        <span
          className={`${bgColor} ${textColor} px-5 py-1.5 rounded-md flex items-center w-4/5`}
        >
          {status}
        </span>
        {/* <ChevronDownIcon className="w-4 h-4 ml-2 text-gray-400" /> */}
      </div>
    );
  };
  // @ts-ignore

  const statusOptions: Record<string, string[]> = {
    Applied: ["Resume_Reviewed", "Rejected"],
    Resume_Reviewed: ["Prescreen", "Coding", "Rejected"],
    Prescreen: ["Coding", "Rejected"],
    Coding: ["Rejected"],
    Rejected: [],
  };
  // @ts-ignore

  const getStatusStyles = (status: any) => {
    switch (status) {
      case "Applied":
        return "bg-green-100 text-green-500 cursor-pointer outline-none w-full";
      case "Resume_Reviewed":
        return "bg-purple-100 text-purple-500 cursor-pointer outline-none w-full";
      case "Prescreen":
      case "Coding":
      case "In Progress":
        return "bg-blue-200 text-blue-500 cursor-pointer outline-none w-full";
      case "Rejected":
        return "bg-red-100 text-red-500 cursor-pointer outline-none w-full";
      default:
        return "";
    }
  };

  const refreshScores = async () => {
    try {
      const summaries = await fetchCandidateSummary(job_id);
      console.log("Scores fetched successfully:", summaries);
      dispatch(setCandidateSummaries(summaries));
      filterAndSortCandidates(
        dispatch,
        client_redux.candidateSummaries,
        "relevanceToJD",
        "No Condition",
        "",
        "",
        "ascending"
      );
      console.log(client_redux);
    } catch (error) {
      console.error("Error generating scores:", error);
    }
  };

  const handleGenerateResumeScores = async () => {
    try {
      const response = await generateResumeScores(job_id);
      console.log("Scores generated successfully:", response);
    } catch (error) {
      console.error("Error generating scores:", error);
    }
  };

  const handleGeneratePrescreenScores = async () => {
    try {
      const response = await generatePreScreenScores(job_id);
      console.log("Scores generated successfully:", response);
    } catch (error) {
      console.error("Error generating scores:", error);
    }
  };

  const handleGenerateCodingScores = async () => {
    try {
      const response = await generateCodingScores(job_id);
      console.log("Scores generated successfully:", response);
    } catch (error) {
      console.error("Error generating scores:", error);
    }
  };

  // const navigateToCandidatePage = () => {
  //   navigate(PATHS.INDIVIDUAL_CANDIDATE_PAGE);
  // };
  return (
    <div>
      {/* <div className="mt-6">
        <div className="flex justify-center items-center">
          <h1 className="font-semibold text-4xl ml-1 flex justify-center">
          </h1>
        </div>
      </div> */}
      <div className="bg-white-50 rounded-md p-4 mt-2">
        {/* Tabs */}
        <div className="flex space-x-8 mb-4">
          {filteredTabs.map((tab) => (
            <div
              key={tab.value}
              className={`relative pb-1 cursor-pointer transition-colors duration-300 ${
                activeTab === tab.value
                  ? "text-primary-700"
                  : "hover:text-primary-700"
              }`}
              onClick={() => setActiveTab(tab.value)}
            >
              <span>{tab.label}</span>
              {activeTab === tab.value && tab.value === "Prescreening" && (
                <span className="absolute -left-1.5 right-2 mx-auto -bottom-1 h-0.5 w-[118%] bg-primary-700"></span>
              )}
              {activeTab === tab.value && tab.value !== "Prescreening" && (
                <span className="absolute -left-1.5 right-2 mx-auto -bottom-1 h-0.5 w-[125%] bg-primary-700"></span>
              )}
            </div>
          ))}
        </div>

        {/* Search and Filters */}
        <div className="flex justify-between items-center mb-4">
          <div className="flex space-x-4">
            <div className="relative">
              <input
                type="text"
                placeholder="Search Application"
                className="pl-2 pr-4 py-2 border rounded-md outline-none"
              />
              <MagnifyingGlassIcon className="w-5 h-5 text-gray-400 absolute right-3 top-1/2 transform -translate-y-1/2" />
            </div>
            <select className="border rounded-md px-4 py-2 outline-none">
              <option>All Job Titles</option>
              <option>Software Engineer</option>
              <option>Data Analyst</option>
              <option>UX Designer</option>
            </select>
          </div>

          <div className="space-x-2">
            {activeTab === "Resume" && (
              <button
                onClick={handleGenerateResumeScores}
                className="p-2 bg-primary-700 rounded-md text-white-50 hover:bg-primary-500 transition-all duration-300"
              >
                Generate Scores
              </button>
            )}
            {activeTab === "Prescreening" && (
              <button
                onClick={handleGeneratePrescreenScores}
                className="p-2 bg-primary-700 rounded-md text-white-50 hover:bg-primary-500 transition-all duration-300"
              >
                Generate Scores
              </button>
            )}
            {activeTab === "Coding" && (
              <button
                onClick={handleGenerateCodingScores}
                className="p-2 bg-primary-700 rounded-md text-white-50 hover:bg-primary-500 transition-all duration-300"
              >
                Generate Scores
              </button>
            )}
            <button
              onClick={refreshScores}
              className="p-2 bg-primary-700 rounded-md text-white-50 hover:bg-primary-500 transition-all duration-300"
            >
              Refresh
            </button>
          </div>

          {/* toggle icon */}

          {/* <div className="flex space-x-2 border rounded-md p-2">
            <FolderArrowDownIcon className="w-6 h-6 text-gray-400 cursor-pointer hover:text-red-500" />
            <TrashIcon className="w-6 h-6 text-gray-400 cursor-pointer hover:text-red-500" />
          </div> */}
        </div>
        {
          <FilterModal
            open={openModal}
            onClose={() => setOpenModal(false)}
            onApply={handleSortAndFilter}
            onClear={() => setUsers(usersData)}
            scoreType={selectedScoreType}
          />
        }

        {canViewOverall && activeTab === "Overall" && <OverallTab />}
        {canViewResume && activeTab === "Resume" && (
          <ResumeTab jobId={job_id} />
        )}
        {canViewPrescreen && activeTab === "Prescreening" && (
          <PrescreeningTab />
        )}
        {canViewCoding && activeTab === "Coding" && <CodingTab />}
        {activeTab === "Shortlisted" && <ShortlistedTab jobId={job_id} />}
        {activeTab === "Rejected" && <RejectedTab jobId={job_id} />}

        {/* <div className="flex items-center w-1/5 justify-center">
                  <select
                    value={user.status}
                    onChange={(e) =>
                      handleStatusChange(user.id, e.target.value)
                    }
                    className={`p-2 rounded-md ${getStatusStyles(user.status)}`}
                    disabled={
                      user.status === "In Progress" ||
                      user.status === "Rejected"
                    }
                  >
                    <option value={user.status}>{user.status}</option>
                    {statusOptions[user.status]?.map((status) => (
                      <option key={status} value={status}>
                        {status}
                      </option>
                    ))}
                  </select>
                </div> */}

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="mt-4 flex">
            {Array.from({ length: totalPages }, (_, index) => (
              <button
                key={index + 1}
                className={`px-4 py-2 mx-1 rounded-md cursor-pointer ${
                  currentPage === index + 1
                    ? "bg-primary-700 text-white-50 hover:bg-primary-500 transition-all duration-300"
                    : "bg-gray-200 hover:bg-primary-500 hover:text-white-50 transition-all duration-300"
                }`}
                onClick={() => setCurrentPage(index + 1)}
              >
                {index + 1}
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default CandidateApplicationList;
