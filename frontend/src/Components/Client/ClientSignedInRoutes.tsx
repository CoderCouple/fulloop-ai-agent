import { Route, Routes, useNavigate } from "react-router-dom";
import { Provider } from "react-redux";
import { useEffect, useState } from "react";
import SideBar from "@src/Shared/SideBar/SideBar";
import { IconEnum } from "./Dashboard/const";
import b2bStore from "./b2bStore";
import TopBar from "./Dashboard/TopBar";
import IndividualCandidateSummary from "./CandidatePage/IndividualCandidateSummary";
import CandidateApplicationList from "./Dashboard/CandidateApplicationList";
import JobList from "./Dashboard/JobList";
import PreScreenInterviewerScreen from "./PreScreenInterview/Pages/PreScreenInterviewerScreen";

const ClientSignedInRoutes = () => {
  const [selectedIcon, setSelectedIcon] = useState(IconEnum.ICON1);
  const navigate = useNavigate();

  useEffect(() => {
    window.onpopstate = () => {
      if (
        window.location.pathname === "/" ||
        window.location.pathname === "/client-home"
      ) {
        window.location.reload();
        navigate("/");
      }
    };
  }, []);

  return (
    <Provider store={b2bStore}>
      <div className="h-screen flex flex-col">
        <TopBar />
        {window.location.pathname !== "/prescreen-interview" && (
          <div className="flex flex-1 overflow-hidden">
            <div className="sticky top-0 h-screen">
              <SideBar
                selectedIcon={selectedIcon}
                setSelectedIcon={setSelectedIcon}
              />
            </div>
            <div className="flex-1 overflow-y-auto">
              <Routes>
                <Route
                  path="/client-home"
                  element={
                    <JobList
                      selectedIcon={selectedIcon}
                      setSelectedIcon={setSelectedIcon}
                    />
                  }
                />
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
                  element={<IndividualCandidateSummary />}
                />
                <Route
                  path="/prescreen-interview"
                  element={
                    <>
                      <PreScreenInterviewerScreen />
                    </>
                  }
                />
              </Routes>
            </div>
          </div>
        )}
        {window.location.pathname === "/prescreen-interview" && (
          <div className="flex-1 overflow-y-auto">
            <Routes>
              <Route
                path="/prescreen-interview"
                element={<PreScreenInterviewerScreen />}
              />
            </Routes>
          </div>
        )}
      </div>
    </Provider>
  );
};

export default ClientSignedInRoutes;
