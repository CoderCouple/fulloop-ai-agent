// import React, { useState, useRef, useEffect } from "react";
// import { Modal } from "@mui/material";

// interface HoverModalProps {
//   feedback: string;
//   children: React.ReactNode;
// }

// const HoverModal: React.FC<HoverModalProps> = ({ feedback, children }) => {
//   const [isHovered, setIsHovered] = useState(false);
//   const [position, setPosition] = useState({ top: 0, left: 0 });
//   const hoverRef = useRef<HTMLDivElement | null>(null);
//   const modalRef = useRef<HTMLDivElement | null>(null);

//   const handleMouseEnter = () => {
//     if (hoverRef.current) {
//       const rect = hoverRef.current.getBoundingClientRect();
//       setPosition({
//         top: rect.bottom + window.scrollY,
//         left: rect.right + window.scrollX - 20,
//       });
//     }
//     setIsHovered(true);
//   };

//   const handleMouseLeave = (event: MouseEvent) => {
//     if (
//       !hoverRef.current?.contains(event.relatedTarget as Node) &&
//       !modalRef.current?.contains(event.relatedTarget as Node)
//     ) {
//       setIsHovered(false);
//     }
//   };

//   useEffect(() => {
//     if (isHovered) {
//       document.addEventListener("mousemove", handleMouseLeave);
//     } else {
//       document.removeEventListener("mousemove", handleMouseLeave);
//     }
//     return () => {
//       document.removeEventListener("mousemove", handleMouseLeave);
//     };
//   }, [isHovered]);

//   return (
//     <div className="relative" onMouseEnter={handleMouseEnter} ref={hoverRef}>
//       {children}
//       <Modal
//         open={isHovered}
//         onClose={() => setIsHovered(false)}
//         className="absolute cursor-pointer duration-1000"
//         style={{
//           top: `${position.top}px`,
//           left: `${position.left}px`,
//           transform: "none",
//         }}
//         BackdropProps={{ style: { backgroundColor: "transparent" } }}
//       >
//         <div
//           className="flex items-center justify-center bg-white-50 w-60 h-auto p-2 rounded-lg border shadow-lg"
//           ref={modalRef}
//         >
//           <p className="text-black-950 break-words overflow-hidden">
//             {feedback}
//           </p>
//         </div>
//       </Modal>
//     </div>
//   );
// };

// export default HoverModal;

import React, { useState, useRef, useEffect } from "react";
import { Modal } from "@mui/material";

interface HoverModalProps {
  feedback: string;
  children: React.ReactNode;
}

const HoverModal: React.FC<HoverModalProps> = ({ feedback, children }) => {
  const [isHovered, setIsHovered] = useState(false);
  const [position, setPosition] = useState({ top: 0, left: 0 });
  const hoverRef = useRef<HTMLDivElement | null>(null);
  const modalRef = useRef<HTMLDivElement | null>(null);

  const handleMouseEnter = () => {
    if (hoverRef.current) {
      const rect = hoverRef.current.getBoundingClientRect();
      setPosition({ top: rect.bottom, left: rect.left });
    }
    setIsHovered(true);
  };
  let hoverFeedback;
  if (feedback !== null && feedback !== "" && feedback !== undefined) {
    hoverFeedback = feedback
  }
  else hoverFeedback = "Evaluation not available"

  const handleMouseLeave = (event: MouseEvent) => {
    if (
      !hoverRef.current?.contains(event.relatedTarget as Node) &&
      !modalRef.current?.contains(event.relatedTarget as Node)
    ) {
      setIsHovered(false);
    }
  };

  useEffect(() => {
    if (isHovered) {
      document.addEventListener("mousemove", handleMouseLeave);
    } else {
      document.removeEventListener("mousemove", handleMouseLeave);
    }
    return () => {
      document.removeEventListener("mousemove", handleMouseLeave);
    };
  }, [isHovered]);

  return (
    <div className="relative" onMouseEnter={handleMouseEnter} ref={hoverRef}>
      {children}
      <Modal
        open={isHovered}
        onClose={() => setIsHovered(false)}
        className="absolute cursor-pointer duration-1000"
        style={{
          top: `${position.top}px`,
          left: `${position.left}px`,
          transform: "none",
        }}
        BackdropProps={{ style: { backgroundColor: "transparent" } }}
      >
        <div
          className="flex items-center justify-center bg-white-50 w-60 h-auto p-2 rounded-lg border border-gray-300 shadow-lg"
          ref={modalRef}
        >
          <p className="text-black break-words">{hoverFeedback}</p>
        </div>
      </Modal>
    </div>
  );
};

export default HoverModal;
