import React, { useState, useRef, useEffect } from "react";
import clsx from "clsx";
import { fontSizes } from "@src/Shared/fontSizes";

interface HoverModalProps {
  feedback: string;
  children: React.ReactNode;
}

const HoverModal: React.FC<HoverModalProps> = ({ feedback, children }) => {
  const [isHovered, setIsHovered] = useState(false);
  const [position, setPosition] = useState<"top" | "bottom">("bottom");
  const hoverRef = useRef<HTMLDivElement | null>(null);
  const modalRef = useRef<HTMLDivElement | null>(null);

  const handleMouseEnter = () => {
    setIsHovered(true);
  };

  const handleMouseLeave = (event: React.MouseEvent) => {
    const relatedTarget = event.relatedTarget as Node | null;

    if (
      !(
        relatedTarget instanceof Node &&
        (hoverRef.current?.contains(relatedTarget) ||
          modalRef.current?.contains(relatedTarget))
      )
    ) {
      setIsHovered(false);
    }
  };

  useEffect(() => {
    if (isHovered && hoverRef.current && modalRef.current) {
      const hoverRect = hoverRef.current.getBoundingClientRect();
      const modalRect = modalRef.current.getBoundingClientRect();

      const spaceBelow = window.innerHeight - hoverRect.bottom;
      const spaceAbove = hoverRect.top;

      if (spaceBelow < modalRect.height && spaceAbove >= modalRect.height) {
        setPosition("top");
      } else {
        setPosition("bottom");
      }
    }
  }, [isHovered]);

  return (
    <div
      className="relative cursor-default"
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
      ref={hoverRef}
    >
      {children}
      {isHovered && feedback && (
        <div
          className={clsx(
            "absolute z-50 bg-white-50 p-4 rounded-lg shadow-lg",
            "flex items-center justify-center h-auto",
            "border border-gray-300",
            "transition-opacity duration-300",
            position === "top" ? "bottom-full mb-1" : "top-full mt-1",
            feedback.length > 300 ? "w-80" : "w-60"
          )}
          ref={modalRef}
          onMouseEnter={() => setIsHovered(true)}
          onMouseLeave={handleMouseLeave}
        >
          <p className={` ${fontSizes["heading-7"]} break-words`}>{feedback}</p>
        </div>
      )}
    </div>
  );
};

export default HoverModal;
