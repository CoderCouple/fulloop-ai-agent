import React, { useRef, useCallback } from "react";

interface SplitterProps {
  LeftComp: React.ReactNode;
  RightComp: React.ReactNode;
}

const Splitter = ({ LeftComp, RightComp }: SplitterProps) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const firstHalfRef = useRef<HTMLDivElement>(null);
  const secondHalfRef = useRef<HTMLDivElement>(null);
  const resizerRef = useRef<HTMLDivElement>(null);

  const handleMouseDown = useCallback((e: React.MouseEvent) => {
    const startPos = {
      x: e.clientX,
      y: e.clientY,
    };
    const currentLeftWidth =
      firstHalfRef.current!.getBoundingClientRect().width;

    const handleMouseMove = (e: MouseEvent) => {
      const dx = e.clientX - startPos.x;
      // const dy = e.clientY - startPos.y;
      updateWidth(currentLeftWidth, dx);
      updateCursor();
    };

    const handleMouseUp = () => {
      document.removeEventListener("mousemove", handleMouseMove);
      document.removeEventListener("mouseup", handleMouseUp);
      resetCursor();
    };

    document.addEventListener("mousemove", handleMouseMove);
    document.addEventListener("mouseup", handleMouseUp);
  }, []);

  const updateWidth = (currentLeftWidth: number, dx: number) => {
    const container = containerRef.current;
    const firstHalfEle = firstHalfRef.current;

    if (!container || !firstHalfEle) {
      return;
    }

    const containerWidth = container.getBoundingClientRect().width;
    const delta = currentLeftWidth + dx;
    const newFirstHalfWidth = (delta * 100) / containerWidth;
    firstHalfEle.style.width = `${newFirstHalfWidth}%`;
  };

  const updateCursor = () => {
    const container = containerRef.current;
    const firstHalfEle = firstHalfRef.current;
    const resizerEle = resizerRef.current;
    const secondHalfEle = secondHalfRef.current;

    if (!container || !firstHalfEle || !resizerEle || !secondHalfEle) {
      return;
    }

    resizerEle.style.cursor = "ew-resize";
    document.body.style.cursor = "ew-resize";
    firstHalfEle.style.userSelect = "none";
    firstHalfEle.style.pointerEvents = "none";
    secondHalfEle.style.userSelect = "none";
    secondHalfEle.style.pointerEvents = "none";
  };

  const resetCursor = () => {
    const container = containerRef.current;
    const firstHalfEle = firstHalfRef.current;
    const resizerEle = resizerRef.current;
    const secondHalfEle = secondHalfRef.current;

    if (!container || !firstHalfEle || !resizerEle || !secondHalfEle) {
      return;
    }

    resizerEle.style.removeProperty("cursor");
    document.body.style.removeProperty("cursor");
    firstHalfEle.style.removeProperty("user-select");
    firstHalfEle.style.removeProperty("pointer-events");
    secondHalfEle.style.removeProperty("user-select");
    secondHalfEle.style.removeProperty("pointer-events");
  };

  return (
    <div className="h-full w-full flex items-center" ref={containerRef}>
      <div className="w-1/2 h-full min-w-[200px]" ref={firstHalfRef}>
        {LeftComp}
      </div>
      <div
        className="hover:bg-blue-300 cursor-ew-resize h-[90%] w-1.5 bg-black-200 flex items-center justify-center rounded-full"
        ref={resizerRef}
        onMouseDown={handleMouseDown}
      >
        <div className="h-5 w-0.5 rounded-full bg-black-600" />
      </div>
      <div
        className="flex-1 flex items-center justify-center h-full min-w-[200px]"
        ref={secondHalfRef}
      >
        {RightComp}
      </div>
    </div>
  );
};

export default Splitter;
