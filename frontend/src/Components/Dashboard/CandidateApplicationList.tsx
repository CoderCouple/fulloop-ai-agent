import { generateScores } from "../../client/api/b2bApi";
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
import { CandidateSummary } from "@src/client/redux/candidateSummarySlice";

import {
  Bars3Icon,
  // @ts-ignore
  ChevronUpIcon,
  FolderArrowDownIcon,
  MagnifyingGlassIcon,
  // @ts-ignore
  NoSymbolIcon,
  TrashIcon,
} from "@heroicons/react/24/outline";
import React, { useEffect, useState } from "react";
// @ts-ignore

import ResumeTab from "./ResumeTab";
import { useSelector } from "react-redux";
import { B2BRootState } from "@src/client/b2bStore";
import { PATHS } from "@src/Shared/const.ts";
import { useNavigate } from "react-router-dom";

interface CandidateApplicationListProps {
  selectedIcon?: number;
  setSelectedIcon: (iconId: number) => void;
}

interface FilterModalProps {
  open: boolean;
  onClose: () => void;
  onApply: (filterConfig: FilterConfig) => void;
  onClear: () => void;
  scoreType: SortableKeys;
}
type UserStatus = "Applied" | "Interviewed" | "Shortlisted" | "Rejected";
// @ts-ignore
interface User {
  id: number;
  name: string;
  email: string;
  userImage: string;
  jobTitle: string;
  resumeScore: number;
  preScreenScore: number;
  interviewScore: number;
  overallScore: number;
  status: UserStatus;
  resumePath: string;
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
  const navigate = useNavigate();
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

  const [candidatesData, setCandidatesData] = useState<CandidateSummary[]>([]);

  useEffect(() => {
    setCandidatesData(client_redux.candidateSummaries);
  }, [client_redux]);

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

  const [activeTab, setActiveTab] = useState("Overall");
  // @ts-ignore

  const handleOpenModal = (scoreType: SortableKeys) => {
    setSelectedScoreType(scoreType);
    setOpenModal(true);
  };
  const tabs = [
    { label: "Overall", value: "Overall" },
    { label: "Resume", value: "Resume" },
    // { label: "Prescreening", value: "Prescreening" },
    // { label: "Coding", value: "Coding" },
  ];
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

  const renderScore = (score: number | null) => {
    if (score === null || score === undefined) {
      return <span className="text-gray-500">-</span>;
    }

    const formattedScore =
      score < 10 ? score.toString().padStart(2, "0") : score.toString();

    if (score < 5) {
      return (
        <span className="text-red-500">
          <span className="text-lg font-semibold">{formattedScore}</span>
        </span>
      );
    }

    if (score <= 8) {
      return (
        <span className="text-yellow-500">
          <span className="text-lg font-semibold">{formattedScore}</span>
        </span>
      );
    }

    return (
      <span className="text-green-500 flex items-center">
        <span className="ml-1 text-lg font-semibold">{formattedScore}</span>
      </span>
    );
  };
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

  const handleGenerateScores = async () => {
    try {
      const response = await generateScores();
      console.log("Scores generated successfully:", response);
    } catch (error) {
      console.error("Error generating scores:", error);
    }
  };
  const handleStatusChange = (userId: any, newStatus: any) => {
    // @ts-ignore

    let updatedStatus = newStatus;
    if (newStatus === "Prescreen" || newStatus === "Coding") {
      updatedStatus = "In Progress";
    }
    setUsers(
      users.map((user) =>
        user.id === userId ? { ...user, status: newStatus } : user
      )
    );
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
          {tabs.map((tab) => (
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
          {activeTab === "Resume" && (
            <div>
              <button
                onClick={handleGenerateScores}
                className="p-2 bg-primary-700 rounded-md text-white-50 hover:bg-primary-500 transition-all duration-300"
              >
                Generate Scores
              </button>
            </div>
          )}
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

        {activeTab === "Overall" && (
          <div>
            {/* Table Header */}
            <div className="flex gap-4 bg-gray-100 p-2 rounded-md mb-2">
              <div className="flex items-center w-2/5">
                <input type="checkbox" className="mr-2" /> Name
              </div>
              <div className="flex items-center w-1/5">Job Title</div>
              <div className="flex items-center w-1/6 justify-center">
                Resume
                <Bars3Icon
                  className="w-6 h-6 ml-2 cursor-pointer hover:text-primary-500 transition-all duration-300"
                  onClick={() => handleOpenModal("resumeScore")}
                />
              </div>
              <div className="flex items-center w-1/6 justify-center">
                Pre Screen
                <Bars3Icon
                  className="w-6 h-6 ml-2 cursor-pointer hover:text-primary-500 transition-all duration-300"
                  onClick={() => handleOpenModal("preScreenScore")}
                />
              </div>
              <div className="flex items-center w-1/6 justify-center">
                Interview
                <Bars3Icon
                  className="w-6 h-6 ml-2 cursor-pointer hover:text-primary-500 transition-all duration-300"
                  onClick={() => handleOpenModal("interviewScore")}
                />
              </div>
              <div className="flex items-center w-1/6 justify-center">
                Overall
                <Bars3Icon
                  className="w-6 h-6 ml-2 cursor-pointer hover:text-primary-500 transition-all duration-300"
                  onClick={() => handleOpenModal("overallScore")}
                />
              </div>
              <div className="flex items-center w-1/4 ml-4">Status</div>
              <div className="flex items-center w-1/6 justify-center">
                Action
              </div>
            </div>

            {/* Table Rows */}
            {candidatesData.map((user) => (
              <div
                key={user.candidateDetails.candidateId}
                className="flex gap-4 items-center py-2 border-b"
              >
                <div className="flex items-center w-2/5">
                  <input type="checkbox" className="mr-2" />

                  <div className="bg-green-100 rounded-full w-10 h-10 flex justify-center items-center">
                    <p className="flex justify-center items-center align-middle">
                      {user.candidateDetails.name &&
                        user.candidateDetails.name[0]}
                    </p>
                  </div>

                  <div className="flex flex-col ml-2 cursor-pointer">
                    <span
                      onClick={() => {
                        navigate(PATHS.INDIVIDUAL_CANDIDATE_PAGE);
                      }}
                    >
                      {user.candidateDetails.name}
                    </span>
                    <span className="text-gray-500 text-sm">
                      {user.candidateDetails.email}
                    </span>
                  </div>
                </div>
                <div className="w-1/5">Software Engineer</div>
                <div className="w-1/6 flex justify-center">
                  {renderScore(user.evaluationScores.resumeScores.overall)}
                </div>
                <div className="w-1/6 flex justify-center">
                  {renderScore(
                    user.evaluationScores.preScreeningScores?.overall ?? null
                  )}
                </div>
                <div className="w-1/6 flex justify-center">
                  {renderScore(
                    user.evaluationScores.codingInterviewScores?.overall ?? null
                  )}
                </div>
                <div className="w-1/6 flex justify-center">
                  {overallScore(user.evaluationScores.overallScore)}
                </div>
                <div className="w-1/4">
                  {renderStatus(user.candidateDetails.status)}
                </div>
                <div className="flex space-x-2 w-1/6 justify-center">
                  <FolderArrowDownIcon
                    className="w-6 h-6 text-gray-400 cursor-pointer hover:text-primary-700 transition-all duration-300"
                    onClick={() => window.open("_blank")}
                  />
                </div>
              </div>
            ))}
          </div>
        )}

        {/* {activeTab === "Resume" && <ResumeTab jobId={"123"}/>} */}

        {activeTab === "Resume" && (
          <div className="flex flex-col">
            <div className="flex gap-4 bg-gray-100 p-2 rounded-md mb-2">
              <div className="flex items-center w-1/4">
                <input type="checkbox" className="mr-2" /> Name
              </div>
              <div className="flex items-center w-1/6 justify-center">
                Relevance to JD
              </div>
              <div className="flex items-center w-1/6 justify-center">
                Education
              </div>
              <div className="flex items-center w-1/6 justify-center">
                Work Experience
              </div>
              <div className="flex items-center w-1/6 justify-center">
                Certifications
              </div>
              <div className="flex items-center w-1/6 justify-center">
                Overall Score
              </div>
              <div className="flex items-center w-1/5 justify-center">
                Status
              </div>
              <div className="flex items-center w-1/5 justify-center">
                Action
              </div>
            </div>

            {users.map((user) => (
              <div
                key={user.id}
                className="flex gap-4 items-center py-2 border-b"
              >
                <div
                  className="flex items-center w-1/4 cursor-pointer"
                  onClick={() => {
                    navigate(PATHS.INDIVIDUAL_CANDIDATE_PAGE);
                  }}
                >
                  <input type="checkbox" className="mr-2" />
                  {user.userImage === "" ? (
                    <div className="bg-green-100 rounded-full w-10 h-10 flex justify-center items-center">
                      <p className="flex justify-center items-center align-middle">
                        {user.name[0]}
                      </p>
                    </div>
                  ) : (
                    <div className="rounded-full flex justify-center items-center">
                      <img
                        src={user.userImage}
                        alt={user.name}
                        className="w-10 h-10 rounded-full mr-2"
                      />{" "}
                    </div>
                  )}
                  <div className="flex flex-col ml-2">
                    <span>{user.name}</span>
                    <span className="text-gray-500 text-sm">{user.email}</span>
                  </div>
                </div>
                <div className="flex items-center w-1/6 justify-center">
                  {renderScore(user.jDScore)}
                </div>
                <div className="flex items-center w-1/6 justify-center">
                  {renderScore(user.education)}
                </div>
                <div className="flex items-center w-1/6 justify-center">
                  {renderScore(user.workExperienceScore)}
                </div>
                <div className="flex items-center w-1/6 justify-center">
                  {renderScore(user.certifications)}
                </div>
                <div className="flex items-center w-1/6 justify-center">
                  {renderScore(user.overallScore)}
                </div>
                <div className="flex items-center w-1/5 justify-center">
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
                </div>
                <div className="flex items-center space-x-2 w-1/5 justify-center">
                  <FolderArrowDownIcon
                    className="w-6 h-6 text-gray-400 cursor-pointer hover:text-primary-700"
                    onClick={() => window.open(user.resumePath, "_blank")}
                  />
                </div>
              </div>
            ))}
          </div>
        )}
        {activeTab === "Prescreening" && (
          <div>
            {/* Table Header */}
            <div className="grid grid-cols-[2.5fr_2fr_1.1fr_1.1fr_1fr_1fr_1.8fr_1fr] gap-4 bg-gray-100 p-2 rounded-md mb-2">
              <div className="flex items-center">
                <input type="checkbox" className="mr-2" />
                Name
                {/* Add sorting icons and logic here if needed */}
              </div>
              <div className="flex items-center">
                Job Title
                {/* Add sorting icons and logic here if needed */}
              </div>
              <div className="flex items-center">
                Pre Screen
                {/* Add sorting icons and logic here if needed */}
              </div>
              <div className="flex items-center">
                Status
                {/* Add sorting icons and logic here if needed */}
              </div>
              <div className="flex items-center">Action</div>
            </div>
            {/* Table Rows */}
            {paginatedUsers.map((user) => (
              <div
                key={user.id}
                className="grid grid-cols-[2.5fr_2fr_1.1fr_1.1fr_1fr_1fr_1.8fr_1fr] gap-4 items-center py-2 border-b"
              >
                <div className="flex items-center">
                  <input type="checkbox" className="mr-2" />
                  {user.userImage === "" ? (
                    <div className="bg-green-100 rounded-full w-10 h-10 flex justify-center items-center">
                      <p className="flex justify-center items-center align-middle">
                        {user.name[0]}
                      </p>
                    </div>
                  ) : (
                    <div className="rounded-full flex justify-center items-center">
                      <img
                        src={user.userImage}
                        alt={user.name}
                        className="w-10 h-10 rounded-full mr-2"
                      />
                    </div>
                  )}
                  <div className="flex flex-col ml-2">
                    <span>{user.name}</span>
                    <span className="text-gray-500 text-sm">{user.email}</span>
                  </div>
                </div>
                <div>{user.jobTitle}</div>
                <div>{renderScore(user.preScreenScore)}</div>
                <div>
                  <select
                    value={user.status}
                    onChange={(e) =>
                      handleStatusChange(user.id, e.target.value as UserStatus)
                    }
                    className={`p-2 rounded-md ${getStatusStyles(
                      user.status as UserStatus
                    )}`}
                  >
                    <option value={user.status}>{user.status}</option>
                    {statusOptions[user.status as UserStatus].map((status) => (
                      <option key={status} value={status}>
                        {status}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="flex space-x-2">
                  <FolderArrowDownIcon
                    className="w-6 h-6 text-gray-400 cursor-pointer hover:text-primary-700"
                    onClick={() => window.open(user.resumePath, "_blank")}
                  />
                  <TrashIcon
                    className="w-6 h-6 text-gray-400 cursor-pointer hover:text-red-500"
                    onClick={() => handleDeleteUser(user.id)}
                  />
                </div>
              </div>
            ))}
          </div>
        )}
        {activeTab === "Coding" && (
          <div>
            {/* Table Header */}

            <div className="grid grid-cols-[2.5fr_2fr_1.1fr_1.1fr_1fr_1fr_1.4fr_1fr] gap-4 bg-gray-100 p-2 rounded-md mb-2">
              <div className="flex items-center">
                <input type="checkbox" className="mr-2" /> Name
              </div>
              <div className="flex items-center">Job Title</div>
              <div className="flex items-center">Resume</div>
              <div className="flex items-center">Pre Screen</div>
              <div className="flex items-center">Interview</div>
              <div className="flex items-center">Overall</div>
              <div className="flex items-center">Status</div>
              <div className="flex items-center">Action</div>
            </div>

            {/* Table Rows */}
            {paginatedUsers.map((user) => (
              <div
                key={user.id}
                className="grid grid-cols-[2.5fr_2fr_1fr_1fr_0.9fr_0.9fr_1.4fr_1fr] gap-4 items-center py-2 border-b"
              >
                <div className="flex items-center">
                  <input type="checkbox" className="mr-2" />
                  {user.userImage === "" ? (
                    <div className="bg-green-100 rounded-full w-10 h-10 flex justify-center items-center">
                      <p className="flex justify-center items-center align-middle">
                        {user.name[0]}
                      </p>
                    </div>
                  ) : (
                    <div className="rounded-full flex justify-center items-center">
                      <img
                        src={user.userImage}
                        alt={user.name}
                        className="w-10 h-10 rounded-full mr-2"
                      />
                    </div>
                  )}
                  <div className="flex flex-col ml-2">
                    <span>{user.name}</span>
                    <span className="text-gray-500 text-sm">{user.email}</span>
                  </div>
                </div>
                <div>{user.jobTitle}</div>
                <div>{renderScore(user.resumeScore)}</div>
                <div>{renderScore(user.preScreenScore)}</div>
                <div>{renderScore(user.interviewScore)}</div>
                <div>{overallScore(user.overallScore)}</div>
                <div className="w-1/5">
                  <select
                    value={user.status}
                    onChange={(e) =>
                      handleStatusChange(user.id, e.target.value as UserStatus)
                    }
                    className={`p-2 rounded-md ${getStatusStyles(user.status)}`}
                  >
                    <option value={user.status}>{user.status}</option>
                    {(statusOptions[user.status as UserStatus] ?? []).map(
                      (status) => (
                        <option key={status} value={status}>
                          {status}
                        </option>
                      )
                    )}
                  </select>
                </div>
                <div className="flex space-x-2">
                  <FolderArrowDownIcon
                    className="w-6 h-6 text-gray-400 cursor-pointer hover:text-primary-700"
                    onClick={() => window.open(user.resumePath, "_blank")}
                  />
                  <TrashIcon
                    className="w-6 h-6 text-gray-400 cursor-pointer hover:text-red-500"
                    onClick={() => handleDeleteUser(user.id)}
                  />
                </div>
              </div>
            ))}
          </div>
        )}
        {/* Pagination */}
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
      </div>
    </div>
  );
};

export default CandidateApplicationList;
