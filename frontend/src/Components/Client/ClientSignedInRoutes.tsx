import { Route, Routes, useLocation } from "react-router-dom";
import { Provider } from "react-redux";
import { useState } from "react";
import SideBar from "@src/Shared/SideBar/SideBar";
import { IconEnum } from "./Dashboard/const";
import b2bStore from "./b2bStore";
import TopBar from "./Dashboard/TopBar";
import IndividualCandidateSummary from "./CandidatePage/IndividualCandidateSummary";
import JobList from "./Dashboard/JobList";
import PreScreenInterviewerScreen from "./PreScreenInterview/Pages/PreScreenInterviewerScreen";
import CandidateApplicationForm from "../CandidateApplication/Pages/candidateApplicationForm";
import CandidateApplicationList from "./RedesignedDashboard/Pages/CandidateApplicationList";
import CandidateSearchPage from "@src/Components/Client/RedesignedDashboard/Pages/CandidateSearchPage";
import CandidateProfile from "@src/Shared/Components/CandidateProfile/CandidateProfile";

const ClientSignedInRoutes = () => {
  const [selectedIcon, setSelectedIcon] = useState(IconEnum.ICON1);
  const location = useLocation();

  return (
    <Provider store={b2bStore}>
      <div className="h-screen flex flex-col relative">
        <TopBar />
        <div className="flex flex-1 overflow-hidden">
          {location.pathname !== "/prescreen-interview" && (
            <div className="sticky top-0 h-screen">
              <SideBar
                selectedIcon={selectedIcon}
                setSelectedIcon={setSelectedIcon}
              />
            </div>
          )}
          <div className="flex-1 overflow-y-auto ml-20 bg-primary-100">
            <Routes>
              <Route
                path="/"
                element={
                  <JobList
                    selectedIcon={selectedIcon}
                    setSelectedIcon={setSelectedIcon}
                  />
                }
              />
              <Route
                path="/candidates-summary"
                element={
                  <CandidateApplicationList
                    selectedIcon={selectedIcon}
                    setSelectedIcon={setSelectedIcon}
                  />
                }
              />
              <Route
                path="/candidate-page"
                element={
                  <IndividualCandidateSummary
                    setSelectedIcon={setSelectedIcon}
                  />
                }
              />
              <Route
                path="/prescreen-interview"
                element={
                  <>
                    <PreScreenInterviewerScreen />
                  </>
                }
              />
              <Route
                path="candidate-application"
                element={<CandidateApplicationForm />}
              />
              <Route
                path="/candidate-search"
                element={
                  <CandidateSearchPage
                    selectedIcon={selectedIcon}
                    setSelectedIcon={setSelectedIcon}
                  />
                }
              />
              <Route path="/candidate-profile" element={<CandidateProfile />} />
            </Routes>
          </div>
        </div>
      </div>
    </Provider>
  );
};

export default ClientSignedInRoutes;
