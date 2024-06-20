import { SelectChangeEvent } from "@mui/material/Select";
import { Modal, Box, Button, TextField, RadioGroup, FormControlLabel, Radio, Select, MenuItem, FormControl } from '@mui/material';
import {
  CheckBadgeIcon,
// @ts-ignore

  ChevronDownIcon,
  BoltIcon,
  HandThumbDownIcon,
  HandThumbUpIcon,
} from "@heroicons/react/20/solid";
import {
    Bars3Icon,
// @ts-ignore

  ChevronUpIcon,
  FolderArrowDownIcon,
  MagnifyingGlassIcon,
  NoSymbolIcon,
  TrashIcon,
} from "@heroicons/react/24/outline";
import React, { useState } from "react";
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
// @ts-ignore
type User = {
  id: number;
  name: string;
  email: string;
  userImage: string;
  jobTitle: string;
  resumeScore: number;
  preScreenScore: number;
  interviewScore: number;
  overallScore: number;
  status: string;
};


type SortableKeys = "resumeScore" | "preScreenScore" | "interviewScore" | "overallScore";

const ITEMS_PER_PAGE = 10;

interface FilterConfig {
    condition: string;
    conditionValue: string;
    conditionValue2: string;
    sortOrder: string;
    scoreType: SortableKeys;
  }

  const FilterModal: React.FC<FilterModalProps> = ({ open, onClose, onApply, onClear, scoreType }) => {
    const [condition, setCondition] = useState<string>('No Condition');
    const [conditionValue, setConditionValue] = useState<string>('');
    const [conditionValue2, setConditionValue2] = useState<string>('');
    const [sortOrder, setSortOrder] = useState<string>('ascending');
  
    const handleConditionChange = (event: SelectChangeEvent<string>) => {
      setCondition(event.target.value as string);
      setConditionValue('');
      setConditionValue2('');
    };

    const handleApply = () => {
      onApply({ condition, conditionValue, conditionValue2, sortOrder, scoreType });
    };
  
    const handleClear = () => {
      setCondition('No Condition');
      setConditionValue('');
      setConditionValue2('');
      setSortOrder('ascending');
      onClear();
    };
  
    return (
      <Modal open={open} onClose={onClose} className='top-12'>
        <Box sx={{ width: 400, padding: 4, margin: 'auto', marginTop: '12%', backgroundColor: 'white', borderRadius: 2, top: '10%' }}>
          <h2>Filter and Sort Options</h2>
          <FormControl fullWidth margin="normal">
            <p className='mb-1'>Condition</p>
            <Select value={condition} onChange={handleConditionChange}>
              <MenuItem value="No Condition">No Condition</MenuItem>
              <MenuItem value="==">== equal to</MenuItem>
              <MenuItem value="!=">!= not equal to</MenuItem>
              <MenuItem value=">">{'>'} greater than</MenuItem>
              <MenuItem value=">=">{'>='} greater than or equal to</MenuItem>
              <MenuItem value="<">{'<'}less than</MenuItem>
              <MenuItem value="<=">{'<='} less than or equal to</MenuItem>
              <MenuItem value="between">between</MenuItem>
            </Select>
          </FormControl>
          {condition !== 'No Condition' && condition !== 'between' && (
            <TextField
              fullWidth
              margin="normal"
              label="Value"
              value={conditionValue}
              onChange={(e) => setConditionValue(e.target.value)}
            />
          )}
          {condition === 'between' && (
            <Box sx={{ display: 'flex', justifyContent: 'space-between', gap: 2 }}>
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
            <RadioGroup row value={sortOrder} onChange={(e) => setSortOrder(e.target.value)}>
              <FormControlLabel value="ascending" control={<Radio />} label="Ascending" />
              <FormControlLabel value="descending" control={<Radio />} label="Descending" />
            </RadioGroup>
          </FormControl>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', marginTop: 2 }}>
            <Button variant="contained" color="secondary" onClick={handleClear}>Clear</Button>
            <Button variant="contained" onClick={handleApply}>Apply</Button>
            <Button variant="outlined" onClick={onClose}>Cancel</Button>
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
      status: "Shortlisted",
      resumePath: "/assets/resume/Aayush Bagrecha.pdf",
    },
    {
      id: 3,
      name: "Emily Johnson",
      email: "emily.johnson@gmail.com",
      userImage: "/assets/users/user4.webp",
      jobTitle: "UX Designer",
      resumeScore: 4,
      preScreenScore: 5,
      interviewScore: 3,
      overallScore: 4,
      status: "Interviewed",
      resumePath: "/assets/resume/Aman Gupta.pdf",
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
      status: "Interviewed",
      resumePath: "/assets/resume/Prakhyat Kulkarni.pdf",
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
      status: "Shortlisted",
      resumePath: "/assets/resume/Aman Gupta.pdf",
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
      status: "Applied",
      resumePath: "/assets/resume/Aman Gupta.pdf",
    },
    {
      id: 7,
      name: "Laura Martinez",
      email: "laura.martinez@gmail.com",
      userImage: "/assets/users/user3.webp",
      jobTitle: "Product Manager",
      resumeScore: 10,
      preScreenScore: 9,
      interviewScore: 8,
      overallScore: 9,
      status: "Interviewed",
      resumePath: "/assets/resume/Aman Gupta.pdf",
    },
    {
      id: 8,
      name: "James Anderson",
      email: "james.anderson@gmail.com",
      userImage: "/assets/users/user7.webp",
      jobTitle: "Backend Developer",
      resumeScore: 6,
      preScreenScore: 5,
      interviewScore: 7,
      overallScore: 6,
      status: "Rejected",
      resumePath: "/assets/resume/Aman Gupta.pdf",
    },
    {
      id: 9,
      name: "Mary Taylor",
      email: "mary.taylor@gmail.com",
      userImage: "/assets/users/user4.webp",
      jobTitle: "Frontend Developer",
      resumeScore: 7,
      preScreenScore: 8,
      interviewScore: 6,
      overallScore: 7,
      status: "Applied",
      resumePath: "/assets/resume/Aman Gupta.pdf",
    },
    {
      id: 10,
      name: "Robert Harris",
      email: "robert.harris@gmail.com",
      userImage: "",
      jobTitle: "QA Engineer",
      resumeScore: 5,
      preScreenScore: 4,
      interviewScore: 5,
      overallScore: 5,
      status: "Rejected",
      resumePath: "/assets/resume/Aman Gupta.pdf",
    },
    {
      id: 11,
      name: "Linda Clark",
      email: "linda.clark@gmail.com",
      userImage: "",
      jobTitle: "Database Administrator",
      resumeScore: 8,
      preScreenScore: 9,
      interviewScore: 10,
      overallScore: 9,
      status: "Shortlisted",
      resumePath: "/assets/resume/Aman Gupta.pdf",
    },
    {
      id: 12,
      name: "Christopher Lewis",
      email: "christopher.lewis@gmail.com",
      userImage: "",
      jobTitle: "Cybersecurity Specialist",
      resumeScore: 4,
      preScreenScore: 6,
      interviewScore: 5,
      overallScore: 5,
      status: "Applied",
      resumePath: "/assets/resume/Aman Gupta.pdf",
    },
    {
      id: 13,
      name: "Karen Walker",
      email: "karen.walker@gmail.com",
      userImage: "/assets/users/user3.webp",
      jobTitle: "Marketing Manager",
      resumeScore: 7,
      preScreenScore: 8,
      interviewScore: 6,
      overallScore: 7,
      status: "Interviewed",
      resumePath: "/assets/resume/Aman Gupta.pdf",
    },
    {
      id: 14,
      name: "Brian King",
      email: "brian.king@gmail.com",
      userImage: "/assets/users/user2.webp",
      jobTitle: "Systems Analyst",
      resumeScore: 6,
      preScreenScore: 5,
      interviewScore: 4,
      overallScore: 5,
      status: "Rejected",
      resumePath: "/assets/resume/Aman Gupta.pdf",
    },
    {
      id: 15,
      name: "Megan Lopez",
      email: "megan.lopez@gmail.com",
      userImage: "",
      jobTitle: "HR Specialist",
      resumeScore: 8,
      preScreenScore: 7,
      interviewScore: 9,
      overallScore: 8,
      status: "Shortlisted",
      resumePath: "/assets/resume/Aman Gupta.pdf",
    },
  ];

  const [users, setUsers] = useState(usersData);

//   const [sortConfig, setSortConfig] = useState<{
//     key: SortableKeys;
//     direction: "ascending" | "descending";
//   }>({
//     key: "name",
//     direction: "ascending",
//   });
// @ts-ignore
  const sortConfig = {
    key: 'resumeScore' as SortableKeys,
    sortOrder: 'ascending' as 'ascending' | 'descending', // specify the sort order
  };
// @ts-ignore

  const [filterConfig, setFilterConfig] = useState({});
  const [openModal, setOpenModal] = useState(false);

  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;
  const totalPages = Math.ceil(users.length / itemsPerPage);

  const startIndex = (currentPage - 1) * ITEMS_PER_PAGE;
  const endIndex = startIndex + ITEMS_PER_PAGE;
// @ts-ignore

  const currentPageData = usersData.slice(startIndex, endIndex);
  const [selectedScoreType, setSelectedScoreType] = useState<SortableKeys>('resumeScore');

  const [activeTab, setActiveTab] = useState("Overall");
  
  const handleOpenModal = (scoreType: SortableKeys) => {
    setSelectedScoreType(scoreType);
    setOpenModal(true);

  }
  const tabs = [
    { label: "Overall", value: "Overall" },
    { label: "Resume", value: "Resume" },
    { label: "Prescreening", value: "Prescreening" },
    { label: "Coding", value: "Coding" },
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

  let filteredUsers = [...usersData];
  const handleSortAndFilter = ({ condition, conditionValue, conditionValue2, sortOrder, scoreType }: FilterConfig) => {

    if (condition !== 'No Condition') {
        filteredUsers = filteredUsers.filter((user) => {
        //   const value = user[sortConfig.key as keyof User];
        let numericValue = user.resumeScore;
        if (scoreType === 'resumeScore') {
          numericValue = user.resumeScore;
          filteredUsers.sort((a, b) => {
            return sortOrder === 'ascending' ? a.resumeScore - b.resumeScore : b.resumeScore - a.resumeScore;
          });
        }
        else if (scoreType === 'preScreenScore') {
          numericValue = user.preScreenScore;
          filteredUsers.sort((a, b) => {
            return sortOrder === 'ascending' ? a.preScreenScore - b.preScreenScore : b.preScreenScore - a.preScreenScore;
          });
        }
        else if (scoreType === 'interviewScore') {
          numericValue = user.interviewScore;
          filteredUsers.sort((a, b) => {
            return sortOrder === 'ascending' ? a.interviewScore - b.interviewScore : b.interviewScore - a.interviewScore;
          });

        }
        else if (scoreType === 'overallScore') {
          numericValue = user.overallScore;
          filteredUsers.sort((a, b) => {
            return sortOrder === 'ascending' ? a.overallScore - b.overallScore : b.overallScore - a.overallScore;
          });

        }
        //   const numericValue = user.resumeScore;
          switch (condition) {
            case '==': return numericValue === Number(conditionValue);
            case '!=': return numericValue !== Number(conditionValue);
            case '>': return numericValue > Number(conditionValue);
            case '>=': return numericValue >= Number(conditionValue);
            case '<': return numericValue < Number(conditionValue);
            case '<=': return numericValue <= Number(conditionValue);
            case 'between': return numericValue >= Number(conditionValue) && numericValue <= Number(conditionValue2);
            default: return true;
          }
        });
      }

    //   const sortedUsers = [...filteredUsers].sort((a, b) => {
    //     const aValue = a[sortConfig.key as keyof User];
    //     const bValue = b[sortConfig.key as keyof User];
    //     if (aValue < bValue) {
    //       return sortOrder === 'ascending' ? -1 : 1;
    //     }
    //     if (aValue > bValue) {
    //       return sortOrder === 'ascending' ? 1 : -1;
    //     }
    //     return 0;
    //   });
    // if (sortOrder === 'ascending') {
    //     const sortedUsers = [...filteredUsers].sort((a, b) => a.resumeScore - b.resumeScore);
    //     setUsers(sortedUsers);

    // }
    // else {
    //     const sortedUsersDescending = [...filteredUsers].sort((a, b) => b.resumeScore - a.resumeScore);
    //     setUsers(sortedUsersDescending);

    // }

    filteredUsers.sort((a, b) => {
        return sortOrder === 'ascending' ? a.resumeScore - b.resumeScore : b.resumeScore - a.resumeScore;
      });

      setUsers(filteredUsers);
    
      setOpenModal(false); 
  };

  const handleDeleteUser = (userId: number) => {
    const updatedUsers = users.filter((user) => user.id !== userId);
    setUsers(updatedUsers);
  };

  const paginatedUsers = users.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

  const renderScore = (score: number) => {
    if (score < 5)
      return (
        <span className="text-primary-500">
          <HandThumbDownIcon className="w-6 h-6 inline mr-1" />{" "}
          <span className="text-lg">{score}</span>
        </span>
      );
    if (score <= 8)
      return (
        <span className="text-yellow-400">
          <HandThumbUpIcon className="w-6 h-6 inline mr-1" />{" "}
          <span className="text-lg">{score}</span>
        </span>
      );
    return (
      <span className="text-green-500 flex items-center">
        <img className="w-7 h-7" src="/assets/thumbsUp.png" alt="" />{" "}
        <span className="ml-1 text-lg">{score}</span>
      </span>
    );
  };
  const overallScore = (score: number) => {
    if (score < 5)
      return (
        <span className="text-primary-500">
          <NoSymbolIcon className="w-6 h-6 inline mr-1" />{" "}
          <span className="text-lg">{score}</span>
        </span>
      );
    if (score <= 8)
      return (
        <span className="text-yellow-500">
          <BoltIcon className="w-6 h-6 inline mr-1" />{" "}
          <span className="text-lg">{score}</span>
        </span>
      );
    return (
      <span className="text-green-500 flex items-center">
        <CheckBadgeIcon className="w-6 h-6 inline mr-1" />{" "}
        <span className="text-lg ml-1">{score}</span>
      </span>
    );
  };

  const renderStatus = (status: string) => {
    let bgColor, textColor;
    switch (status) {
      case "Applied":
        bgColor = "bg-green-100";
        textColor = "text-green-500";
        break;
      case "Shortlisted":
        bgColor = "bg-yellow-100";
        textColor = "text-yellow-500";
        break;
      case "Interviewed":
        bgColor = "bg-purple-100";
        textColor = "text-purple-500";
        break;
      case "Rejected":
        bgColor = "bg-primary-100";
        textColor = "text-primary-500";
        break;
      default:
        bgColor = "bg-gray-100";
        textColor = "text-gray-500";
    }
    return (
      <div className="flex items-center">
        <span
          className={`${bgColor} ${textColor} px-5 py-1.5 rounded-md flex items-center w-2/3`}
        >
          {status}
        </span>
        {/* <ChevronDownIcon className="w-4 h-4 ml-2 text-gray-400" /> */}
      </div>
    );
  };
  return (
    <div>
      <div className="mt-6">
        <div className="flex justify-center items-center">
          <h1 className="font-semibold text-4xl ml-1 flex justify-center">
            Applicant Summary
          </h1>
        </div>
      </div>
      <div className="bg-white-50 rounded-md p-4 mt-14">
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
          {/* toggle icon */}

          {/* <div className="flex space-x-2 border rounded-md p-2">
            <FolderArrowDownIcon className="w-6 h-6 text-gray-400 cursor-pointer hover:text-red-500" />
            <TrashIcon className="w-6 h-6 text-gray-400 cursor-pointer hover:text-red-500" />
          </div> */}
        </div>
        {<FilterModal
        open={openModal}
        onClose={() => setOpenModal(false)}
        onApply={handleSortAndFilter}
        onClear={() => setUsers(usersData)}
        scoreType={selectedScoreType}
      />}
        {activeTab === "Overall" && (
          <div>
            {/* Table Header */}

            <div className="grid grid-cols-[2.5fr_2fr_1.1fr_1.1fr_1fr_1fr_1.4fr_1fr] gap-4 bg-gray-100 p-2 rounded-md mb-2">
              <div className="flex items-center">
                <input type="checkbox" className="mr-2" /> Name
                {/* {sortConfig.key === "name" &&
                sortConfig.direction === "ascending" ? (
                  <ChevronUpIcon
                    className="w-4 h-4 ml-3 cursor-pointer hover:text-primary-700 transition-all duration-300"
                    onClick={() => sortUsers("name")}
                  />
                ) : (
                  <ChevronDownIcon
                    className="w-4 h-4 ml-3 cursor-pointer hover:text-primary-700 transition-all duration-300"
                    onClick={() => sortUsers("name")}
                  />
                )} */}
              </div>
              <div className="flex items-center">
                Job Title
                {/* {sortConfig.key === "jobTitle" &&
                sortConfig.direction === "ascending" ? (
                  <ChevronUpIcon
                    className="w-4 h-4 ml-2 cursor-pointer hover:text-primary-700 transition-all duration-300"
                    onClick={() => sortUsers("jobTitle")}
                  />
                ) : (
                  <ChevronDownIcon
                    className="w-4 h-4 ml-2 cursor-pointer hover:text-primary-700 transition-all duration-300"
                    onClick={() => sortUsers("jobTitle")}
                  />
                )} */}
              </div>
              <div className="flex items-center">
                Resume
                {/* {sortConfig.key === "resumeScore" &&
                sortConfig.direction === "ascending" ? (
                  <ChevronUpIcon
                    className="w-4 h-4 ml-6 cursor-pointer hover:text-primary-700 transition-all duration-300"
                    onClick={() => sortUsers("resumeScore")}
                  />
                ) : (
                  <ChevronDownIcon
                    className="w-4 h-4 ml-6 cursor-pointer hover:text-primary-700 transition-all duration-300"
                    onClick={() => sortUsers("resumeScore")}
                  />
                )} */}
                <Bars3Icon className="w-6 h-6 ml-8 cursor-pointer hover:text-primary-500 transition-all duration-300" onClick={() => handleOpenModal('resumeScore')}/>
              </div>
              <div className="flex items-center">
                Pre Screen
                <Bars3Icon className="w-6 h-6 ml-4 cursor-pointer hover:text-primary-500 transition-all duration-300" onClick={() => handleOpenModal('preScreenScore')}/>

                {/* {sortConfig.key === "preScreenScore" &&
                sortConfig.direction === "ascending" ? (
                  <ChevronUpIcon
                    className="w-4 h-4 -ml- cursor-pointer hover:text-primary-700 transition-all duration-300"
                    onClick={() => sortUsers("preScreenScore")}
                  />
                ) : (
                  <ChevronDownIcon
                    className="w-4 h-4 -ml- cursor-pointer hover:text-primary-700 transition-all duration-300"
                    onClick={() => sortUsers("preScreenScore")}
                  />
                )} */}
              </div>
              <div className="flex items-center">
                Interview
                <Bars3Icon className="w-6 h-6 ml-4 cursor-pointer hover:text-primary-500 transition-all duration-300" onClick={() => handleOpenModal('interviewScore')}/>

                {/* {sortConfig.key === "interviewScore" &&
                sortConfig.direction === "ascending" ? (
                  <ChevronUpIcon
                    className="w-4 h-4 ml-4 cursor-pointer hover:text-primary-700 transition-all duration-300"
                    onClick={() => sortUsers("interviewScore")}
                  />
                ) : (
                  <ChevronDownIcon
                    className="w-4 h-4 ml-4 cursor-pointer hover:text-primary-700 transition-all duration-300"
                    onClick={() => sortUsers("interviewScore")}
                  />
                )} */}
              </div>
              <div className="flex items-center">
                Overall
                <Bars3Icon className="w-6 h-6 ml-4 cursor-pointer hover:text-primary-500 transition-all duration-300" onClick={() => handleOpenModal('overallScore')}/>

                {/* {sortConfig.key === "overallScore" &&
                sortConfig.direction === "ascending" ? (
                  <ChevronUpIcon
                    className="w-4 h-4 ml-1 cursor-pointer hover:text-primary-700 transition-all duration-300"
                    onClick={() => sortUsers("overallScore")}
                  />
                ) : (
                  <ChevronDownIcon
                    className="w-4 h-4 ml-1 cursor-pointer hover:text-primary-700 transition-all duration-300"
                    onClick={() => sortUsers("overallScore")}
                  />
                )} */}
              </div>
              <div className="flex items-center">
                Status
                {/* {sortConfig.key === "status" &&
                sortConfig.direction === "ascending" ? (
                  <ChevronUpIcon
                    className="w-4 h-4 ml-2 cursor-pointer hover:text-primary-700 transition-all duration-300"
                    onClick={() => sortUsers("status")}
                  />
                ) : (
                  <ChevronDownIcon
                    className="w-4 h-4 ml-2 cursor-pointer hover:text-primary-700 transition-all duration-300"
                    onClick={() => sortUsers("status")}
                  />
                )} */}
              </div>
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
                <div>{renderStatus(user.status)}</div>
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
        {activeTab === "Resume" && (
          <div>
            {/* Table Header */}

            <div className="grid grid-cols-[2.5fr_2fr_1.1fr_1.1fr_1fr_1fr_1.4fr_1fr] gap-4 bg-gray-100 p-2 rounded-md mb-2">
              <div className="flex items-center">
                <input type="checkbox" className="mr-2" /> Name
                {/* {sortConfig.key === "name" &&
                sortConfig.direction === "ascending" ? (
                  <ChevronUpIcon
                    className="w-4 h-4 ml-3 cursor-pointer hover:text-primary-700 transition-all duration-300"
                    onClick={() => sortUsers("name")}
                  />
                ) : (
                  <ChevronDownIcon
                    className="w-4 h-4 ml-3 cursor-pointer hover:text-primary-700 transition-all duration-300"
                    onClick={() => sortUsers("name")}
                  />
                )} */}
              </div>
              <div className="flex items-center">
                Job Title
                {/* {sortConfig.key === "jobTitle" &&
                sortConfig.direction === "ascending" ? (
                  <ChevronUpIcon
                    className="w-4 h-4 ml-2 cursor-pointer hover:text-primary-700 transition-all duration-300"
                    onClick={() => sortUsers("jobTitle")}
                  />
                ) : (
                  <ChevronDownIcon
                    className="w-4 h-4 ml-2 cursor-pointer hover:text-primary-700 transition-all duration-300"
                    onClick={() => sortUsers("jobTitle")}
                  />
                )} */}
              </div>
              <div className="flex items-center">
                Resume
                {/* {sortConfig.key === "resumeScore" &&
                sortConfig.direction === "ascending" ? (
                  <ChevronUpIcon
                    className="w-4 h-4 ml-6 cursor-pointer hover:text-primary-700 transition-all duration-300"
                    onClick={() => sortUsers("resumeScore")}
                  />
                ) : (
                  <ChevronDownIcon
                    className="w-4 h-4 ml-6 cursor-pointer hover:text-primary-700 transition-all duration-300"
                    onClick={() => sortUsers("resumeScore")}
                  />
                )} */}
              </div>
              <div className="flex items-center">
                Pre Screen
                {/* {sortConfig.key === "preScreenScore" &&
                sortConfig.direction === "ascending" ? (
                  <ChevronUpIcon
                    className="w-4 h-4 -ml- cursor-pointer hover:text-primary-700 transition-all duration-300"
                    onClick={() => sortUsers("preScreenScore")}
                  />
                ) : (
                  <ChevronDownIcon
                    className="w-4 h-4 -ml- cursor-pointer hover:text-primary-700 transition-all duration-300"
                    onClick={() => sortUsers("preScreenScore")}
                  />
                )} */}
              </div>
              <div className="flex items-center">
                Interview
                {/* {sortConfig.key === "interviewScore" &&
                sortConfig.direction === "ascending" ? (
                  <ChevronUpIcon
                    className="w-4 h-4 ml-4 cursor-pointer hover:text-primary-700 transition-all duration-300"
                    onClick={() => sortUsers("interviewScore")}
                  />
                ) : (
                  <ChevronDownIcon
                    className="w-4 h-4 ml-4 cursor-pointer hover:text-primary-700 transition-all duration-300"
                    onClick={() => sortUsers("interviewScore")}
                  />
                )} */}
              </div>
              <div className="flex items-center">
                Overall
                {/* {sortConfig.key === "overallScore" &&
                sortConfig.direction === "ascending" ? (
                  <ChevronUpIcon
                    className="w-4 h-4 ml-1 cursor-pointer hover:text-primary-700 transition-all duration-300"
                    onClick={() => sortUsers("overallScore")}
                  />
                ) : (
                  <ChevronDownIcon
                    className="w-4 h-4 ml-1 cursor-pointer hover:text-primary-700 transition-all duration-300"
                    onClick={() => sortUsers("overallScore")}
                  />
                )} */}
              </div>
              <div className="flex items-center">
                Status
                {/* {sortConfig.key === "status" &&
                sortConfig.direction === "ascending" ? (
                  <ChevronUpIcon
                    className="w-4 h-4 ml-2 cursor-pointer hover:text-primary-700 transition-all duration-300"
                    onClick={() => sortUsers("status")}
                  />
                ) : (
                  <ChevronDownIcon
                    className="w-4 h-4 ml-2 cursor-pointer hover:text-primary-700 transition-all duration-300"
                    onClick={() => sortUsers("status")}
                  />
                )} */}
              </div>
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
                <div>{renderStatus(user.status)}</div>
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
        {activeTab === "Prescreening" && (
          <div>
            {/* Table Header */}

            <div className="grid grid-cols-[2.5fr_2fr_1.1fr_1.1fr_1fr_1fr_1.4fr_1fr] gap-4 bg-gray-100 p-2 rounded-md mb-2">
              <div className="flex items-center">
                <input type="checkbox" className="mr-2" /> Name
                {/* {sortConfig.key === "name" &&
                sortConfig.direction === "ascending" ? (
                  <ChevronUpIcon
                    className="w-4 h-4 ml-3 cursor-pointer hover:text-primary-700 transition-all duration-300"
                    onClick={() => sortUsers("name")}
                  />
                ) : (
                  <ChevronDownIcon
                    className="w-4 h-4 ml-3 cursor-pointer hover:text-primary-700 transition-all duration-300"
                    onClick={() => sortUsers("name")}
                  />
                )} */}
              </div>
              <div className="flex items-center">
                Job Title
                {/* {sortConfig.key === "jobTitle" &&
                sortConfig.direction === "ascending" ? (
                  <ChevronUpIcon
                    className="w-4 h-4 ml-2 cursor-pointer hover:text-primary-700 transition-all duration-300"
                    onClick={() => sortUsers("jobTitle")}
                  />
                ) : (
                  <ChevronDownIcon
                    className="w-4 h-4 ml-2 cursor-pointer hover:text-primary-700 transition-all duration-300"
                    onClick={() => sortUsers("jobTitle")}
                  />
                )} */}
              </div>
              <div className="flex items-center">
                Resume
                {/* {sortConfig.key === "resumeScore" &&
                sortConfig.direction === "ascending" ? (
                  <ChevronUpIcon
                    className="w-4 h-4 ml-6 cursor-pointer hover:text-primary-700 transition-all duration-300"
                    onClick={() => sortUsers("resumeScore")}
                  />
                ) : (
                  <ChevronDownIcon
                    className="w-4 h-4 ml-6 cursor-pointer hover:text-primary-700 transition-all duration-300"
                    onClick={() => sortUsers("resumeScore")}
                  />
                )} */}
              </div>
              <div className="flex items-center">
                Pre Screen
                {/* {sortConfig.key === "preScreenScore" &&
                sortConfig.direction === "ascending" ? (
                  <ChevronUpIcon
                    className="w-4 h-4 -ml- cursor-pointer hover:text-primary-700 transition-all duration-300"
                    onClick={() => sortUsers("preScreenScore")}
                  />
                ) : (
                  <ChevronDownIcon
                    className="w-4 h-4 -ml- cursor-pointer hover:text-primary-700 transition-all duration-300"
                    onClick={() => sortUsers("preScreenScore")}
                  />
                )} */}
              </div>
              <div className="flex items-center">
                Interview
                {/* {sortConfig.key === "interviewScore" &&
                sortConfig.direction === "ascending" ? (
                  <ChevronUpIcon
                    className="w-4 h-4 ml-4 cursor-pointer hover:text-primary-700 transition-all duration-300"
                    onClick={() => sortUsers("interviewScore")}
                  />
                ) : (
                  <ChevronDownIcon
                    className="w-4 h-4 ml-4 cursor-pointer hover:text-primary-700 transition-all duration-300"
                    onClick={() => sortUsers("interviewScore")}
                  />
                )} */}
              </div>
              <div className="flex items-center">
                Overall
                {/* {sortConfig.key === "overallScore" &&
                sortConfig.direction === "ascending" ? (
                  <ChevronUpIcon
                    className="w-4 h-4 ml-1 cursor-pointer hover:text-primary-700 transition-all duration-300"
                    onClick={() => sortUsers("overallScore")}
                  />
                ) : (
                  <ChevronDownIcon
                    className="w-4 h-4 ml-1 cursor-pointer hover:text-primary-700 transition-all duration-300"
                    onClick={() => sortUsers("overallScore")}
                  />
                )} */}
              </div>
              <div className="flex items-center">
                Status
                {/* {sortConfig.key === "status" &&
                sortConfig.direction === "ascending" ? (
                  <ChevronUpIcon
                    className="w-4 h-4 ml-2 cursor-pointer hover:text-primary-700 transition-all duration-300"
                    onClick={() => sortUsers("status")}
                  />
                ) : (
                  <ChevronDownIcon
                    className="w-4 h-4 ml-2 cursor-pointer hover:text-primary-700 transition-all duration-300"
                    onClick={() => sortUsers("status")}
                  />
                )} */}
              </div>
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
                <div>{renderStatus(user.status)}</div>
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
                {/* {sortConfig.key === "name" &&
                sortConfig.direction === "ascending" ? (
                  <ChevronUpIcon
                    className="w-4 h-4 ml-3 cursor-pointer hover:text-primary-700 transition-all duration-300"
                    onClick={() => sortUsers("name")}
                  />
                ) : (
                  <ChevronDownIcon
                    className="w-4 h-4 ml-3 cursor-pointer hover:text-primary-700 transition-all duration-300"
                    onClick={() => sortUsers("name")}
                  />
                )} */}
              </div>
              <div className="flex items-center">
                Job Title
                {/* {sortConfig.key === "jobTitle" &&
                sortConfig.direction === "ascending" ? (
                  <ChevronUpIcon
                    className="w-4 h-4 ml-2 cursor-pointer hover:text-primary-700 transition-all duration-300"
                    onClick={() => sortUsers("jobTitle")}
                  />
                ) : (
                  <ChevronDownIcon
                    className="w-4 h-4 ml-2 cursor-pointer hover:text-primary-700 transition-all duration-300"
                    onClick={() => sortUsers("jobTitle")}
                  />
                )} */}
              </div>
              <div className="flex items-center">
                Resume
                {/* {sortConfig.key === "resumeScore" &&
                sortConfig.direction === "ascending" ? (
                  <ChevronUpIcon
                    className="w-4 h-4 ml-6 cursor-pointer hover:text-primary-700 transition-all duration-300"
                    onClick={() => sortUsers("resumeScore")}
                  />
                ) : (
                  <ChevronDownIcon
                    className="w-4 h-4 ml-6 cursor-pointer hover:text-primary-700 transition-all duration-300"
                    onClick={() => sortUsers("resumeScore")}
                  />
                )} */}
              </div>
              <div className="flex items-center">
                Pre Screen
                {/* {sortConfig.key === "preScreenScore" &&
                sortConfig.direction === "ascending" ? (
                  <ChevronUpIcon
                    className="w-4 h-4 -ml- cursor-pointer hover:text-primary-700 transition-all duration-300"
                    onClick={() => sortUsers("preScreenScore")}
                  />
                ) : (
                  <ChevronDownIcon
                    className="w-4 h-4 -ml- cursor-pointer hover:text-primary-700 transition-all duration-300"
                    onClick={() => sortUsers("preScreenScore")}
                  />
                )} */}
              </div>
              <div className="flex items-center">
                Interview
                {/* {sortConfig.key === "interviewScore" &&
                sortConfig.direction === "ascending" ? (
                  <ChevronUpIcon
                    className="w-4 h-4 ml-4 cursor-pointer hover:text-primary-700 transition-all duration-300"
                    onClick={() => sortUsers("interviewScore")}
                  />
                ) : (
                  <ChevronDownIcon
                    className="w-4 h-4 ml-4 cursor-pointer hover:text-primary-700 transition-all duration-300"
                    onClick={() => sortUsers("interviewScore")}
                  />
                )} */}
              </div>
              <div className="flex items-center">
                Overall
                {/* {sortConfig.key === "overallScore" &&
                sortConfig.direction === "ascending" ? (
                  <ChevronUpIcon
                    className="w-4 h-4 ml-1 cursor-pointer hover:text-primary-700 transition-all duration-300"
                    onClick={() => sortUsers("overallScore")}
                  />
                ) : (
                  <ChevronDownIcon
                    className="w-4 h-4 ml-1 cursor-pointer hover:text-primary-700 transition-all duration-300"
                    onClick={() => sortUsers("overallScore")}
                  />
                )} */}
              </div>
              <div className="flex items-center">
                Status
                {/* {sortConfig.key === "status" &&
                sortConfig.direction === "ascending" ? (
                  <ChevronUpIcon
                    className="w-4 h-4 ml-2 cursor-pointer hover:text-primary-700 transition-all duration-300"
                    onClick={() => sortUsers("status")}
                  />
                ) : (
                  <ChevronDownIcon
                    className="w-4 h-4 ml-2 cursor-pointer hover:text-primary-700 transition-all duration-300"
                    onClick={() => sortUsers("status")}
                  />
                )} */}
              </div>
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
                <div>{renderStatus(user.status)}</div>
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
