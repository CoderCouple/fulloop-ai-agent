import { Dialog, DialogBackdrop, DialogPanel } from "@headlessui/react";
import { CheckCircleIcon, XCircleIcon } from "@heroicons/react/20/solid";
import Button from "@src/Shared/Button/Button";
import { useCall, useCallStateHooks } from "@stream-io/video-react-sdk";

interface PermissionModalProps {
  open: boolean;
  setOpen: React.Dispatch<React.SetStateAction<boolean>>;
  hasVideoPermission: boolean;
  hasAudioPermission: boolean;
  hasSharedScreen: boolean;
}

const PermissionModal = ({
  open,
  setOpen,
  hasVideoPermission,
  hasAudioPermission,
  hasSharedScreen,
}: PermissionModalProps) => {
  const { useCameraState, useMicrophoneState } = useCallStateHooks();
  const call = useCall();

  const { camera } = useCameraState();
  const { microphone } = useMicrophoneState();
  const permissions = [
    {
      content: "Ensure your browser has permission to access your camera.",
      title: "Camera Access",
      hasPermission: hasVideoPermission,
      buttonTitle: "Enable Camera",
      buttonOnClick: () => {
        camera.enable();
      },
    },
    {
      content: "Ensure your browser has permission to access your microphone.",
      title: "Microphone Access",
      hasPermission: hasAudioPermission,
      buttonTitle: "Enable Mic",
      buttonOnClick: () => {
        microphone.enable();
      },
    },
    {
      content:
        "Ensure your browser has permission to share your screen. When prompted, select the Entire screen option.",
      title: "Screen Sharing Access",
      hasPermission: hasSharedScreen,
      buttonTitle: "Enable Screen Sharing",
      buttonOnClick: () => {
        call?.screenShare.enable();
      },
    },
  ];

  const hasAllPermissions =
    hasVideoPermission && hasAudioPermission && hasSharedScreen;

  return (
    <Dialog open={open} onClose={() => {}} className="relative z-10">
      <DialogBackdrop
        transition
        className="fixed inset-0 bg-gray-500 bg-opacity-75 transition-opacity data-[closed]:opacity-0 data-[enter]:duration-300 data-[leave]:duration-200 data-[enter]:ease-out data-[leave]:ease-in"
      />
      <div className="fixed inset-0 z-10 w-screen overflow-y-auto">
        <div className="flex min-h-full items-end justify-center p-4 text-center sm:items-center sm:p-0">
          <DialogPanel
            transition
            className="relative transform overflow-hidden rounded-lg bg-white-50 px-4 pb-4 pt-5 text-left shadow-xl transition-all data-[closed]:translate-y-4 data-[closed]:opacity-0 data-[enter]:duration-300 data-[leave]:duration-200 data-[enter]:ease-out data-[leave]:ease-in sm:my-8 sm:w-full sm:max-w-md sm:p-6 data-[closed]:sm:translate-y-0 data-[closed]:sm:scale-95"
          >
            <div className="text-md">
              {permissions.map((permission) => (
                <div className="mb-2">
                  <span className="flex font-semibold gap-2">
                    {permission.hasPermission ? (
                      <CheckCircleIcon className="h-6 w-6 text-green-600" />
                    ) : (
                      <XCircleIcon className="h-6 w-6 text-red-600" />
                    )}

                    {permission.title}
                  </span>
                  <div className="text-sm text-gray-500">
                    {permission.content}
                  </div>
                  <Button
                    title={permission.buttonTitle}
                    onClick={permission.buttonOnClick}
                  />
                </div>
              ))}
            </div>
            <div className="mt-5 sm:mt-6 flex justify-end">
              <Button
                disabled={!hasAllPermissions}
                onClick={() => setOpen(false)}
                title="close"
              />
            </div>
          </DialogPanel>
        </div>
      </div>
    </Dialog>
  );
};

export default PermissionModal;
