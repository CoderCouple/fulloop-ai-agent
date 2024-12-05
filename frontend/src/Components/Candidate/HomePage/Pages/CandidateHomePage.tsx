import { useState, useEffect } from "react";
import { useDispatch } from "react-redux";
import { useSession, useUser } from "@clerk/clerk-react";
import Spinner from "@src/Shared/Spinner/Spinner";
import { fetchCadidateDetails } from "@src/Components/Candidate/common/API";
import { updateClerkUserInfo } from "@src/store/features/userSlice";
import { setSessionId } from "@src/store/features/sessionSlice";
import useFirebase from "@src/firebase/hooks/UseFirebase";
import { createSession } from "@src/firebase/service/SessionService";
import HomePageInfo from "@src/Components/Candidate/HomePage/Pages/HomePageInfo";
import CandidateForm from "@src/Components/Candidate/HomePage/Pages/CandidateForm";

const CandidateHomePage = () => {
  const dispatch = useDispatch();
  const { user } = useUser();
  const [selectedJobId, setSelectedJobId] = useState<string>("");
  const [candidateId, setCandidateId] = useState<string>("");
  const [firstEffectDone, setFirstEffectDone] = useState(false);
  const [loading, setLoading] = useState(false);
  const session = useSession();
  const { registerNewUser } = useFirebase();

  useEffect(() => {
    const fetchDetails = async () => {
      if (user?.id) {
        const result = await fetchCadidateDetails(dispatch, user?.id);
        if (result) {
          const { jobId, candidateId } = result;
          setSelectedJobId(jobId);
          setCandidateId(candidateId);
        }
      }
    };

    fetchDetails();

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
      setFirstEffectDone(true);
    }, 100);
  }, [user?.id]);

  useEffect(() => {
    if (firstEffectDone) {
      createSession(user?.id!, session.session?.id!);
      registerNewUser(user);
    }
  }, [firstEffectDone]);

  if (loading) {
    return (
      <div className="fixed top-0 left-0 right-0 bottom-0 flex justify-center items-center">
        <Spinner height={28} width={28} />
      </div>
    );
  }

  return (
    <>
      <div className="rounded-lg shadow bg-white-50">
        <div className="flex w-full bg-white-50 shadow-lg rounded-lg overflow-hidden p-12">
          <div className="w-1/3 p-8 flex justify-center flex-col space-y-4">
            <HomePageInfo />
          </div>
          <div className="w-2/3 p-10 bg-primary-100 rounded-md">
            <CandidateForm
              candidateId={candidateId}
              jobId={selectedJobId}
              setLoading={setLoading}
            />
          </div>
        </div>
      </div>
    </>
  );
};

export default CandidateHomePage;
