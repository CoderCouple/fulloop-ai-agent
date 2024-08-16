import { useState, useEffect } from 'react';

const useDynamicHeight = (heightOffset: number) => {
  const [height, setHeight] = useState(window.innerHeight - heightOffset);

  useEffect(() => {
    const handleResize = () => {
      setHeight(window.innerHeight - heightOffset);
    };

    window.addEventListener('resize', handleResize);
    return () => {
      window.removeEventListener('resize', handleResize);
    };
  }, [heightOffset]);

  return height;
};

const useDynamicWidth = (widthOffset: number) => {
  const [width, setWidth] = useState(window.innerWidth - widthOffset);

  useEffect(() => {
    const handleResize = () => {
      setWidth(window.innerWidth - widthOffset);
    };

    window.addEventListener('resize', handleResize);
    return () => {
      window.removeEventListener('resize', handleResize);
    };
  }, [widthOffset]);

  return width;
};

export { useDynamicHeight, useDynamicWidth };
