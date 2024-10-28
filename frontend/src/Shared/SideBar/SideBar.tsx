import { IconEnum, IconType } from "@src/Components/Client/Dashboard/const";
import { UserIcon } from "@heroicons/react/24/outline";
import useNavigation from "@src/Components/Client/Common/Navigation/Navigation";

interface SideBarProps {
  selectedIcon: number;
  setSelectedIcon: (iconId: number) => void;
}

const SideBar: React.FC<SideBarProps> = ({ selectedIcon, setSelectedIcon }) => {
  const topIcons = [
    {
      id: IconEnum.ICON1,
      src: "M5 4.75C4.86193 4.75 4.75 4.86193 4.75 5V9C4.75 9.13807 4.86193 9.25 5 9.25H9C9.13807 9.25 9.25 9.13807 9.25 9V5C9.25 4.86193 9.13807 4.75 9 4.75H5ZM3.25 5C3.25 4.0335 4.0335 3.25 5 3.25H9C9.9665 3.25 10.75 4.0335 10.75 5V9C10.75 9.9665 9.9665 10.75 9 10.75H5C4.0335 10.75 3.25 9.9665 3.25 9V5Z M15 4.75C14.8619 4.75 14.75 4.86193 14.75 5V9C14.75 9.13807 14.8619 9.25 15 9.25H19C19.1381 9.25 19.25 9.13807 19.25 9V5C19.25 4.86193 19.1381 4.75 19 4.75H15ZM13.25 5C13.25 4.0335 14.0335 3.25 15 3.25H19C19.9665 3.25 20.75 4.0335 20.75 5V9C20.75 9.9665 19.9665 10.75 19 10.75H15C14.0335 10.75 13.25 9.9665 13.25 9V5Z M5 14.75C4.86193 14.75 4.75 14.8619 4.75 15V19C4.75 19.1381 4.86193 19.25 5 19.25H9C9.13807 19.25 9.25 19.1381 9.25 19V15C9.25 14.8619 9.13807 14.75 9 14.75H5ZM3.25 15C3.25 14.0335 4.0335 13.25 5 13.25H9C9.9665 13.25 10.75 14.0335 10.75 15V19C10.75 19.9665 9.9665 20.75 9 20.75H5C4.0335 20.75 3.25 19.9665 3.25 19V15Z M15 14.75C14.8619 14.75 14.75 14.8619 14.75 15V19C14.75 19.1381 14.8619 19.25 15 19.25H19C19.1381 19.25 19.25 19.1381 19.25 19V15C19.25 14.8619 19.1381 14.75 19 14.75H15ZM13.25 15C13.25 14.0335 14.0335 13.25 15 13.25H19C19.9665 13.25 20.75 14.0335 20.75 15V19C20.75 19.9665 19.9665 20.75 19 20.75H15C14.0335 20.75 13.25 19.9665 13.25 19V15Z",
      type: IconType.SVG,
      alt: "Job Lists",
    },
    {
      id: IconEnum.ICON2,
      src: "M7.5 3.125C6.00423 3.125 4.79167 4.33756 4.79167 5.83333C4.79167 7.3291 6.00423 8.54167 7.5 8.54167C8.99577 8.54167 10.2083 7.3291 10.2083 5.83333C10.2083 4.33756 8.99577 3.125 7.5 3.125ZM3.54167 5.83333C3.54167 3.64721 5.31387 1.875 7.5 1.875C9.68613 1.875 11.4583 3.64721 11.4583 5.83333C11.4583 8.01946 9.68613 9.79167 7.5 9.79167C5.31387 9.79167 3.54167 8.01946 3.54167 5.83333Z M5.83333 13.125C5.11504 13.125 4.42616 13.4103 3.91825 13.9183C3.41034 14.4262 3.125 15.115 3.125 15.8333V17.5C3.125 17.8452 2.84518 18.125 2.5 18.125C2.15482 18.125 1.875 17.8452 1.875 17.5V15.8333C1.875 14.7835 2.29204 13.7767 3.03437 13.0344C3.7767 12.292 4.78352 11.875 5.83333 11.875H9.16667C10.2165 11.875 11.2233 12.292 11.9656 13.0344C12.708 13.7767 13.125 14.7835 13.125 15.8333V17.5C13.125 17.8452 12.8452 18.125 12.5 18.125C12.1548 18.125 11.875 17.8452 11.875 17.5V15.8333C11.875 15.115 11.5897 14.4262 11.0817 13.9183C10.5738 13.4103 9.88496 13.125 9.16667 13.125H5.83333Z M12.7279 2.45331C12.8135 2.11892 13.154 1.91725 13.4884 2.00286C14.3398 2.22087 15.0945 2.71606 15.6334 3.41036C16.1723 4.10466 16.4649 4.95858 16.4649 5.8375C16.4649 6.71642 16.1723 7.57034 15.6334 8.26464C15.0945 8.95894 14.3398 9.45413 13.4884 9.67214C13.154 9.75775 12.8135 9.55608 12.7279 9.22169C12.6422 8.8873 12.8439 8.54682 13.1783 8.4612C13.7609 8.31204 14.2772 7.97322 14.646 7.49817C15.0147 7.02313 15.2149 6.43886 15.2149 5.8375C15.2149 5.23614 15.0147 4.65187 14.646 4.17682C14.2772 3.70178 13.7609 3.36296 13.1783 3.2138C12.8439 3.12818 12.6422 2.7877 12.7279 2.45331Z M14.3948 12.4688C14.4811 12.1345 14.822 11.9336 15.1562 12.0198C16.0022 12.2382 16.7521 12.7304 17.2891 13.4195C17.8261 14.1087 18.12 14.9561 18.125 15.8297L18.125 15.8333L18.125 17.5C18.125 17.8452 17.8452 18.125 17.5 18.125C17.1548 18.125 16.875 17.8452 16.875 17.5V15.8352C16.8712 15.2381 16.6701 14.6589 16.3031 14.1878C15.9356 13.7163 15.4225 13.3796 14.8438 13.2302C14.5095 13.1439 14.3086 12.803 14.3948 12.4688Z",
      type: IconType.SVG,
      alt: "Candidate Summary",
    },
    {
      id: IconEnum.ICON3,
      src: "",
      type: IconType.HEROICON,
      alt: "Individual Candidate page",
    },
    {
      id: IconEnum.ICON4,
      src: "M15.5 14h-.79l-.28-.27C15.41 12.59 16 11.11 16 9.5 16 5.91 13.09 3 9.5 3S3 5.91 3 9.5 5.91 16 9.5 16c1.61 0 3.09-.59 4.23-1.57l.27.28v.79l5 4.99L20.49 19l-4.99-5zm-6 0C7.01 14 5 11.99 5 9.5S7.01 5 9.5 5 14 7.01 14 9.5 11.99 14 9.5 14z",
      type: IconType.SVG,
      alt: "Candidate Search",
    },
  ];

  const { iconSelected, getJobId, getCandidateId } = useNavigation();

  const handleIconClick = (iconId: number) => {
    iconSelected(iconId, setSelectedIcon);
  };

  return (
    <div className="flex flex-col min-h-screen fixed top-0 left-0 justify-start bg-white-50 w-20 mt-[76px]">
      <div className="flex flex-col flex-1 justify-start items-center gap-4">
        {topIcons.map((icon) => {
          const isIcon3 = icon.id === IconEnum.ICON3;
          const isIcon3Enabled = isIcon3 && getJobId() && getCandidateId();

          return (
            <button
              key={icon.id}
              onClick={() =>
                !isIcon3 || isIcon3Enabled ? handleIconClick(icon.id) : null
              }
              disabled={isIcon3 && !isIcon3Enabled}
              className={`flex justify-center items-center rounded-md p-3 ${
                selectedIcon === icon.id
                  ? "bg-primary-700 hover:bg-primary-700 text-white-50"
                  : "bg-white"
              } ${
                isIcon3 && !isIcon3Enabled
                  ? "cursor-not-allowed"
                  : "hover:bg-primary-100"
              } transition-colors duration-300`}>
              {icon.type === IconType.SVG ? (
                <svg
                  className={`w-6 h-6 ${
                    selectedIcon === icon.id
                      ? "text-white-50 fill-current"
                      : "fill-current"
                  }`}
                  viewBox="0 0 24 24">
                  <path d={icon.src} />
                </svg>
              ) : (
                isIcon3 && (
                  <UserIcon
                    className={`w-6 h-6 ${
                      selectedIcon === icon.id
                        ? "text-white-50"
                        : "text-gray-900"
                    }`}
                  />
                )
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
};

export default SideBar;
