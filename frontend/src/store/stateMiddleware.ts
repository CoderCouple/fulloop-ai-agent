import { Middleware, PayloadAction } from "@reduxjs/toolkit";
import { IRootState } from "@src/store/store";
import { storeReduxState } from "../firebase/service/SessionService";

const stateMiddleware: Middleware = (storeApi) => (next) => (action) => {
  // const clerkUser = useUser();
  // const userSession = useSession();

  const excludedActionTypes = [
    //    'session/setLanguage',
    //     'session/setToken',
    //     'session/setTotalTime',
    "session/setSessionId",
    "session/updateTime",
    "user/updateClerkUserInfo",
    "session/updateCode",
    //    'session/addMessage',
    "user/setUserId",
  ];

  const result = next(action);
  const store = storeApi.getState() as unknown as IRootState;
  const userId = store.user.candidateId;
  const sessionId = store.session.id;

  // Use a type assertion to treat the action as PayloadAction<any> when needed
  const payloadAction = action as PayloadAction<any>;
  if (!excludedActionTypes.includes(payloadAction.type)) {
    // Assuming updateFirestore is an async function that updates Firestore based on the current state
    //console.log(`storeReduxState: ${JSON.stringify(store.feedback, null, 2)}`);
    //console.log(`storeReduxState: ${JSON.stringify(store.solution, null, 2)}`);
    //console.log('Satte middleware called for action',payloadAction.type)

    let conversations = store.session.conversations.filter(
      (message) => message.role === "assistant" || message.role === "user"
    );
    const updatedSession = {
      ...store.session,
      conversations: conversations,
    };

    storeReduxState(store.feedback, userId, sessionId, "StateMiddleware");
    storeReduxState(store.question, userId, sessionId, "StateMiddleware");
    storeReduxState(updatedSession, userId, sessionId, "StateMiddleware");
    storeReduxState(store.solution, userId, sessionId, "StateMiddleware");
    storeReduxState(store.user, userId, sessionId, "StateMiddleware");
  }
  return result;
};

export default stateMiddleware;
