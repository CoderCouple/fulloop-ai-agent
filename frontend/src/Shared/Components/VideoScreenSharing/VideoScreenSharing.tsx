import Spinner from "@src/Shared/Spinner/Spinner";
import {
  Call,
  StreamCall,
  StreamVideo,
  StreamVideoClient,
  useCall,
  useCallStateHooks,
  User,
  CallingState,
  StreamTheme,
  StreamVideoParticipant,
  ParticipantView,
} from "@stream-io/video-react-sdk";
import { useEffect, useState } from "react";
import PermissionModal from "./PermissionModal";
import { useSelector } from "react-redux";
import { IRootState } from "@src/store/store";
import { generateToken } from "./utils";

const apiKey = import.meta.env.VITE_GET_STREAM_KEY || "";
const secret = import.meta.env.VITE_GET_STREAM_SECRET || "";

interface VideoScreenSharingProps {
  disableVideoScreenSharing?: boolean;
}

const VideoScreenSharing = ({
  disableVideoScreenSharing,
}: VideoScreenSharingProps) => {
  if (disableVideoScreenSharing) {
    return <></>;
  }

  const userId =
    useSelector((state: IRootState) => state.user.candidateId) || "placeholder";

  const interviewCode = useSelector(
    (state: IRootState) => state.session.currentInterviewCode
  );
  const callId = `${userId}_${interviewCode}`; // set in use_effect ?
  const [videoClient, setVideoClient] = useState<StreamVideoClient>();
  const [videoCall, setVideoCall] = useState<Call>();

  const userObj: User = {
    id: userId,
  };

  useEffect(() => {
    const exp = Math.round(new Date().getTime() / 1000) + 60 * 60;
    (async () => {
      const token = await generateToken({
        userId,
        expiration: exp,
        apiSecret: secret,
      });
      console.log({ token });
      const client = new StreamVideoClient({
        apiKey,
        user: userObj,
        token,
      });

      setVideoClient(client);
      const call = client.call("default", callId);
      setVideoCall(call);
      call.join({ create: true });
    })();
  }, []);

  if (!videoClient || !videoCall) {
    return <Spinner />;
  }

  return (
    <StreamVideo client={videoClient}>
      <StreamCall call={videoCall}>
        <VideoScreenSharingContainer />
      </StreamCall>
    </StreamVideo>
  );
};

const VideoScreenSharingContainer = () => {
  const {
    useCallCallingState,
    useLocalParticipant,
    // useIsCallRecordingInProgress,
    useScreenShareState,
    useCameraState,
    useMicrophoneState,
  } = useCallStateHooks();

  const callingState = useCallCallingState();
  const { hasBrowserPermission, camera } = useCameraState();
  const { isMute, microphone } = useMicrophoneState();
  const { mediaStream } = useScreenShareState();
  const streamTrack = mediaStream?.getVideoTracks()[0];
  const displaySurface = streamTrack?.getSettings().displaySurface || "";
  const localParticipant = useLocalParticipant();
  const isVideoScreenSharingOn = useSelector(
    (state: IRootState) => state.session.isVideoScreenSharingOn
  );

  const call = useCall();
  // const isCallRecordingInProgress = useIsCallRecordingInProgress();
  // const [isAwaitingResponse, setIsAwaitingResponse] = useState(false);
  const [showPermissionModal, setShowPermissionModal] = useState(false);

  useEffect(() => {
    if (!hasBrowserPermission || isMute || displaySurface !== "monitor") {
      setShowPermissionModal(true);
    }

    if (hasBrowserPermission) {
      camera.enable();
    }

    if (!isMute) {
      microphone.enable();
    }
  }, [hasBrowserPermission, isMute, displaySurface]);

  useEffect(() => {
    if (!call) return;
    // const eventHandlers = [
    //   call.on("call.recording_started", () => setIsAwaitingResponse(false)),
    //   call.on("call.recording_stopped", () => setIsAwaitingResponse(false)),
    // ];

    call.screenShare.enable();
    // setIsAwaitingResponse(true);
    call.startRecording();
    return () => {
      // eventHandlers.forEach((unsubscribe) => unsubscribe());
      // setIsAwaitingResponse(true);
      call.stopRecording();
      streamTrack?.stop();
      call.screenShare.disable();
      camera.disable();
      microphone.disable();
    };
  }, [call]);

  useEffect(() => {
    if (!call) {
      return;
    }

    if (!displaySurface) {
      return;
    }

    if (callingState === CallingState.JOINED) {
      // setIsAwaitingResponse(true);
      call.startRecording();
    }

    return () => {
      // setIsAwaitingResponse(true);
      call.stopRecording();
      streamTrack?.stop();
      call.screenShare.disable();
      camera.disable();
      microphone.disable();
    };
  }, [callingState, call, displaySurface]);

  if (callingState !== CallingState.JOINED) {
    return <Spinner />;
  }
  return (
    <div className="flex w-full justify-center">
      <VideoScreenSharingView
        localParticipant={localParticipant}
        showPermissionModal={showPermissionModal}
        setShowPermissionModal={setShowPermissionModal}
        hasVideoPermission={hasBrowserPermission}
        hasAudioPermission={!isMute}
        hasSharedScreen={displaySurface === "monitor"}
        isVideoScreenSharingOn={isVideoScreenSharingOn}
      />
    </div>
  );
};

interface VideoScreenSharingViewProps {
  localParticipant: StreamVideoParticipant | undefined;
  showPermissionModal: boolean;
  setShowPermissionModal: React.Dispatch<React.SetStateAction<boolean>>;
  hasVideoPermission: boolean;
  hasAudioPermission: boolean;
  hasSharedScreen: boolean;
  isVideoScreenSharingOn: boolean;
}

const VideoScreenSharingView = ({
  localParticipant,
  showPermissionModal,
  setShowPermissionModal,
  hasVideoPermission,
  hasAudioPermission,
  hasSharedScreen,
  isVideoScreenSharingOn,
}: VideoScreenSharingViewProps) => {
  if (!localParticipant || !isVideoScreenSharingOn) {
    return <></>;
  }

  if (showPermissionModal) {
    return (
      <PermissionModal
        setOpen={setShowPermissionModal}
        open={showPermissionModal}
        hasVideoPermission={hasVideoPermission}
        hasAudioPermission={hasAudioPermission}
        hasSharedScreen={hasSharedScreen}
      />
    );
  }

  return (
    <>
      <StreamTheme className="flex w-full">
        <div className="flex w-full justify-around rounded-lg items-center p-2 gap-2">
          <div className="w-[250px] border border-primary-900">
            <ParticipantView
              participant={localParticipant}
              trackType="screenShareTrack"
              ParticipantViewUI={<></>}
            />
          </div>
          <div className="w-[250px] border border-primary-900">
            <ParticipantView
              participant={localParticipant}
              ParticipantViewUI={<></>}
            />
          </div>
        </div>
      </StreamTheme>
    </>
  );
};

export default VideoScreenSharing;
