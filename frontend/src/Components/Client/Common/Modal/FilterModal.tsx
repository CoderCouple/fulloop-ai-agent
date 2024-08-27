import React, { useState } from "react";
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
import { useDispatch, useSelector } from "react-redux";
import {
  setFilterConditions,
  setScoreType,
  setSortColumn,
} from "../../Store/candidateSummarySlice";
import { CandidateApplicationTabs, FilterColumns, FilterOperator } from "../Enums";
import { B2BRootState } from "../../b2bStore";

interface FilterModalProps {
  open: boolean;
  onClose: () => void;
  tab: CandidateApplicationTabs;
  onApply: (
    condition: string,
    conditionValue: string,
    conditionValue2: string,
    sortOrder: string
  ) => void;
}

const TabToColumnsMap = {
  [CandidateApplicationTabs.OVERALL]: [
    { value: FilterColumns.OVERALL_SCORE, name: "Overall Score" },
    { value: FilterColumns.RESUME_OVERALL_SCORE, name: "Resume Overall" },
    {
      value: FilterColumns.PRE_SCREEN_OVERALL_SCORE,
      name: "Pre-Screen Overall",
    },
    { value: FilterColumns.CODING_OVERALL_SCORE, name: "Coding Overall" },
  ],
  [CandidateApplicationTabs.RESUME]: [
    { value: FilterColumns.YEARS_OF_EXPERIENCE, name: "Years of Experience" },
    { value: FilterColumns.RESUME_OVERALL_SCORE, name: "Overall Resume Score" },
    {
      value: FilterColumns.RESUME_RELEVANCE_TO_JD_SCORE,
      name: "Relevance to JD",
    },
    { value: FilterColumns.RESUME_EDUCATION_SCORE, name: "Education Score" },
    {
      value: FilterColumns.RESUME_WORK_EXPERIENCE_SCORE,
      name: "Work Experience Score",
    },
    {
      value: FilterColumns.RESUME_CERTIFICATIONS_SCORE,
      name: "Certifications Score",
    },
  ],
  [CandidateApplicationTabs.PRESCREENING]: [
    {
      value: FilterColumns.PRE_SCREEN_OVERALL_SCORE,
      name: "Overall Pre-Screen Score",
    },
    {
      value: FilterColumns.PRE_SCREEN_SUBJECT_MATTER_EXPERTISE_SCORE,
      name: "Subject Matter Expertise",
    },
    {
      value: FilterColumns.PRE_SCREEN_PRIMARY_SKILL_LEVEL_SCORE,
      name: "Primary Skill Level",
    },
    {
      value: FilterColumns.PRE_SCREEN_RESUME_AUTHENTICITY_SCORE,
      name: "Resume Authenticity",
    },
    {
      value: FilterColumns.PRE_SCREEN_COMMUNICATION_SCORE,
      name: "Communication",
    },
    {
      value: FilterColumns.PRE_SCREEN_CONCEPT_CLARITY_SCORE,
      name: "Concept Clarity",
    },
  ],
  [CandidateApplicationTabs.CODING]: [
    { value: FilterColumns.CODING_OVERALL_SCORE, name: "Overall Coding Score" },
    {
      value: FilterColumns.CODING_PROBLEM_SOLVING_SCORE,
      name: "Problem Solving",
    },
    { value: FilterColumns.CODING_CODING_SCORE, name: "Coding" },
    {
      value: FilterColumns.CODING_TIME_MANAGEMENT_SCORE,
      name: "Time Management",
    },
    { value: FilterColumns.CODING_DEBUGGING_SCORE, name: "Debugging" },
    { value: FilterColumns.CODING_OPTIMIZATION_SCORE, name: "Optimization" },
    { value: FilterColumns.CODING_COMMUNICATION_SCORE, name: "Communication" },
  ],
  [CandidateApplicationTabs.SHORTLISTED]: [
    { value: FilterColumns.OVERALL_SCORE, name: "Overall Score" },
    { value: FilterColumns.RESUME_OVERALL_SCORE, name: "Resume Overall" },
    {
      value: FilterColumns.PRE_SCREEN_OVERALL_SCORE,
      name: "Pre-Screen Overall",
    },
    { value: FilterColumns.CODING_OVERALL_SCORE, name: "Coding Overall" },
  ],
  [CandidateApplicationTabs.REJECTED]: [
    { value: FilterColumns.OVERALL_SCORE, name: "Overall Score" },
    { value: FilterColumns.RESUME_OVERALL_SCORE, name: "Resume Overall" },
    {
      value: FilterColumns.PRE_SCREEN_OVERALL_SCORE,
      name: "Pre-Screen Overall",
    },
    { value: FilterColumns.CODING_OVERALL_SCORE, name: "Coding Overall" },
  ],
};

const FilterModal: React.FC<FilterModalProps> = ({
  open,
  onClose,
  onApply,
  tab,
}) => {
  const [condition, setCondition] = useState<string>(FilterOperator.GREATER_THAN);
  const [conditionValue, setConditionValue] = useState<string>("0");
  const [conditionValue2, setConditionValue2] = useState<string>("");
  const [sortOrder, setSortOrder] = useState<string>("DESC");
  const dispatch = useDispatch();
  const scoreType = useSelector(
    (state: B2BRootState) => state.candidateSummary.filterConditions.scoreType
  );
  const sortColumn = useSelector(
    (state: B2BRootState) => state.candidateSummary.filterConditions.sortColumn
  );

  const handleConditionChange = (event: SelectChangeEvent<string>) => {
    setCondition(event.target.value as string);
    setConditionValue("");
    setConditionValue2("");
  };

  const handleApply = () => {
    dispatch(
      setFilterConditions({
        condition: condition,
        conditionValue: conditionValue,
        conditionValue2: conditionValue2,
        sortOrder: sortOrder,
      })
    );
    onApply(condition, conditionValue, conditionValue2, sortOrder);
    onClose();
  };

  const handleClear = () => {
    dispatch(setScoreType(FilterColumns.RESUME_RELEVANCE_TO_JD_SCORE));
    setCondition(FilterOperator.GREATER_THAN);
    setConditionValue("0");
    setConditionValue2("");
    setSortOrder("DESC");
  };

  return (
    <Modal open={open} onClose={onClose}>
      <Box
        sx={{
          width: 500,
          padding: 4,
          margin: "auto",
          marginTop: "5%",
          backgroundColor: "white",
          borderRadius: 2,
        }}
      >
        <h2>Filter and Sort Options</h2>
        <FormControl fullWidth margin="normal">
          <p className="mb-1">Select Column for filtering</p>
          <Select
            value={scoreType}
            onChange={(e) =>
              dispatch(setScoreType(e.target.value as FilterColumns))
            }
          >
            {TabToColumnsMap[tab].map((option) => (
              <MenuItem value={option.value}>{option.name}</MenuItem>
            ))}
          </Select>
        </FormControl>
        <FormControl fullWidth margin="normal">
          <p className="mb-1">Condition</p>
          <Select value={condition} onChange={handleConditionChange}>
            <MenuItem value="No Condition">No Condition</MenuItem>
            <MenuItem value="==">== equal to</MenuItem>
            <MenuItem value="!=">!= not equal to</MenuItem>
            <MenuItem value=">">{">"} greater than</MenuItem>
            <MenuItem value=">=">{">="} greater than or equal to</MenuItem>
            <MenuItem value="<">{"<"} less than</MenuItem>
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
        <FormControl fullWidth margin="normal">
          <p className="mb-1">Select Column for sorting</p>
          <Select
            value={sortColumn}
            onChange={(e) =>
              dispatch(setSortColumn(e.target.value as FilterColumns))
            }
          >
            {TabToColumnsMap[tab].map((option) => (
              <MenuItem value={option.value}>{option.name}</MenuItem>
            ))}
          </Select>
        </FormControl>
        <FormControl component="fieldset" margin="normal">
          <RadioGroup
            row
            value={sortOrder}
            onChange={(e) => setSortOrder(e.target.value)} 
          >
            <FormControlLabel
              value="ASC"
              control={<Radio />}
              label="Ascending"
            />
            <FormControlLabel
              value="DESC"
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
          <Button variant="contained" onClick={handleApply}>
            Apply
          </Button>
          <Button variant="outlined" onClick={onClose}>
            Cancel
          </Button>
        </Box>
      </Box>
    </Modal>
  );
};

export default FilterModal;
