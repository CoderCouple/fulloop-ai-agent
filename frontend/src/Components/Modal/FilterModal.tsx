// @ts-ignore

import React, { useState, ChangeEvent, MouseEvent } from 'react';
import { SelectChangeEvent } from "@mui/material/Select";
import { Modal, Box, Button, TextField, RadioGroup, FormControlLabel, Radio, Select, MenuItem, FormControl } from '@mui/material';

interface FilterModalProps {
  open: boolean;
  onClose: () => void;
  onApply: (filterConfig: FilterConfig) => void;
  onClear: () => void;
}

interface FilterConfig {
  condition: string;
  conditionValue: string;
  conditionValue2: string;
  sortOrder: string;
}

const FilterModal: React.FC<FilterModalProps> = ({ open, onClose, onApply, onClear }) => {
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
    onApply({ condition, conditionValue, conditionValue2, sortOrder });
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

export default FilterModal;