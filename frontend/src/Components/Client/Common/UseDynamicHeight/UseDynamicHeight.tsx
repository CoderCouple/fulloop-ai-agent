import { useState, useEffect } from 'react';
import { LayoutOffsets } from './const';

const useDynamicHeight = () => {
  const [height, setHeight] = useState(window.innerHeight - LayoutOffsets.ColumnOffset);

  useEffect(() => {
    const handleResize = () => {
      setHeight(window.innerHeight - LayoutOffsets.ColumnOffset);
    };

    window.addEventListener('resize', handleResize);
    return () => {
      window.removeEventListener('resize', handleResize);
    };
  }, []);

  return height;
};

export default useDynamicHeight;
