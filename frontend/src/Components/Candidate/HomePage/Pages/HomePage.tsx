import { useEffect, useState } from "react";
import { useUser, useSession } from "@clerk/clerk-react";
import { CANDIDATE_HOME_SCREEN_TABS } from "@src/Shared/const";
import { useDispatch } from "react-redux";
import { updateClerkUserInfo } from "@src/store/features/userSlice";
import { setSessionId } from "@src/store/features/sessionSlice";
import { createSession } from "@src/firebase/service/SessionService";
import useFirebase from "@src/firebase/hooks/UseFirebase";
import CodingTab from "@src/Components/Candidate/HomePage/Pages/CodingTab";
import ResumeReviewTab from "@src/Components/Candidate/HomePage/Pages/ResumeReviewTab";
import FeedbackTab from "@src/Components/Candidate/HomePage/Pages/FeedbackTab";
import TabsNavigation from "@src/Components/Candidate/HomePage/common/TabsNavigation";
import PreScreeningTab from "@src/Components/Candidate/HomePage/Pages/PreScreeningTab";
import { fetchCadidateDetails } from "@src/Components/Candidate/common/API";
import useNavigation from "@src/Components/Candidate/common/Navigation/Navigation";

const HomePage = () => {
  const { navigateToHomePageTab, getActiveTab, getCandidateId, getJobId } =
    useNavigation();
  const [currentTab, setCurrentTab] = useState(
    getActiveTab() || CANDIDATE_HOME_SCREEN_TABS.RESUME_REVIEW
  );
  const { user } = useUser();
  const session = useSession();
  const dispatch = useDispatch();
  const { registerNewUser } = useFirebase();

  const [firstEffectDone, setFirstEffectDone] = useState(false);
  const candidateId = getCandidateId() || null;
  const selectedJobId = getJobId() || null;

  useEffect(() => {
    //console.log("Running first effect");
    dispatch(
      updateClerkUserInfo({
        id: user?.id || "",
        email: user?.primaryEmailAddress?.emailAddress || "",
        name: user?.fullName || "",
        phoneNo: user?.primaryPhoneNumber?.phoneNumber || "",
        profilePic: user?.imageUrl || "",
      })
    );
    dispatch(setSessionId(session.session?.id!));
    setTimeout(() => {
      setFirstEffectDone(true); // Update the state to indicate completion
    }, 100);
    if (user?.id) {
      fetchCadidateDetails(
        dispatch,
        navigateToHomePageTab,
        user?.id,
        currentTab
      );
    }
  }, [user?.id]);

  //Second useEffect that depends on the first
  useEffect(() => {
    if (firstEffectDone) {
      createSession(user?.id!, session.session?.id!);
      registerNewUser(user);
    }
  }, [firstEffectDone]);

  return (
    <>
      <div className="overflow-hidden rounded-lg bg-white shadow m-20 bg-white-50 min-h-screen">
        <div className="px-8 py-8 mt-2">
          <div className="pb-10 flex justify-center">
            <TabsNavigation
              currentTab={currentTab}
              setCurrentTab={setCurrentTab}
            />
          </div>

          {currentTab === CANDIDATE_HOME_SCREEN_TABS.SCREENING_INTERVIEW &&
            selectedJobId &&
            candidateId && (
              <>
                <PreScreeningTab
                  candidateId={candidateId}
                  jobId={selectedJobId}
                />
              </>
            )}
          {currentTab === CANDIDATE_HOME_SCREEN_TABS.CODING &&
            candidateId &&
            selectedJobId && (
              <>
                <CodingTab candidateId={candidateId} jobId={selectedJobId} />
              </>
            )}
          {currentTab === CANDIDATE_HOME_SCREEN_TABS.RESUME_REVIEW &&
            candidateId &&
            selectedJobId && (
              <div>
                <ResumeReviewTab
                  candidateId={candidateId}
                  jobId={selectedJobId}
                />
              </div>
            )}
          {currentTab === CANDIDATE_HOME_SCREEN_TABS.FEEDBACK &&
            candidateId &&
            selectedJobId && (
              <FeedbackTab candidateId={candidateId} jobId={selectedJobId} />
            )}
        </div>
      </div>
    </>
  );
};

export default HomePage;
