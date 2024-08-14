import React, { useState } from "react";

interface VideoPlayerProps {
  videoUrl: string; // The S3 URL for the video
  controls?: boolean; // Option to show/hide controls
  autoplay?: boolean; // Option to autoplay the video
  loop?: boolean; // Option to loop the video
  muted?: boolean; // Option to mute the video
}

const VideoPlayer: React.FC<VideoPlayerProps> = ({
  videoUrl,
  controls = true,
  autoplay = false,
  loop = false,
  muted = false,
}) => {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const handleLoadedData = () => {
    setLoading(false);
  };

  const handleError = (
    _event: React.SyntheticEvent<HTMLVideoElement, Event>
  ) => {
    setError("Failed to load video.");
    setLoading(false);
  };

  return (
    <div className="video-player">
      {loading && <p>Loading video...</p>}
      {error && <p className="error-message">{error}</p>}
      <video
        src={videoUrl}
        controls={controls}
        autoPlay={autoplay}
        loop={loop}
        muted={muted}
        onLoadedData={handleLoadedData}
        onError={handleError}
        style={{ display: loading || error ? "none" : "block" }}
      >
        Your browser does not support the video tag.
      </video>
    </div>
  );
};

export default VideoPlayer;
