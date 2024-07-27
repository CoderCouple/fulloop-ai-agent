import React from "react";
import VideoComponent from "./VideoModal";

const App: React.FC = () => {
  return (
    <div className="p-4">
      <VideoComponent url="https://www.loom.com/embed/73071f693b9c4c7b8a43a7b3cbe2d8ea" />
    </div>
  );
};

export default App;
