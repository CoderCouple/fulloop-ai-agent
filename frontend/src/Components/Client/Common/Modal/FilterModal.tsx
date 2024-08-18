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
import { CandidateApplicationTabs } from "../Enums";
import { B2BRootState } from "../../b2bStore";
import { ScoreType } from "../const";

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
    "overallScore",
    "resumeOverall",
    "preScreenOverall",
    "codingOverall",
  ],
  [CandidateApplicationTabs.RESUME]: [
    "yearsOfExperience",
    "overall",
    "relevanceToJD",
    "education",
    "workExperience",
    "certifications",
  ],
  [CandidateApplicationTabs.PRESCREENING]: [
    "overall",
    "subjectMatterExpertise",
    "primarySkillLevel",
    "resumeAuthenticity",
    "communication",
    "conceptClarity",
  ],
  [CandidateApplicationTabs.CODING]: [
    "overall",
    "problemSolving",
    "coding",
    "timeManagement",
    "debugging",
    "optimization",
    "communication",
  ],
  [CandidateApplicationTabs.SHORTLISTED]: [
    "overallScore",
    "resumeOverall",
    "preScreenOverall",
    "codingOverall",
  ],
  [CandidateApplicationTabs.REJECTED]: [
    "overallScore",
    "resumeOverall",
    "preScreenOverall",
    "codingOverall",
  ],
};

const FilterModal: React.FC<FilterModalProps> = ({
  open,
  onClose,
  onApply,
  tab,
}) => {
  const [condition, setCondition] = useState<string>("No Condition");
  const [conditionValue, setConditionValue] = useState<string>("");
  const [conditionValue2, setConditionValue2] = useState<string>("");
  const [sortOrder, setSortOrder] = useState<string>("ascending");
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
    dispatch(setScoreType("relevanceToJD"));
    setCondition("No Condition");
    setConditionValue("");
    setConditionValue2("");
    setSortOrder("ascending");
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
              dispatch(setScoreType(e.target.value as ScoreType))
            }
          >
            {TabToColumnsMap[tab].map((option) => (
              <MenuItem value={option}>{option}</MenuItem>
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
              dispatch(setSortColumn(e.target.value as ScoreType))
            }
          >
            {TabToColumnsMap[tab].map((option) => (
              <MenuItem value={option}>{option}</MenuItem>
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
