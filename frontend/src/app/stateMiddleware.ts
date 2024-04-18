import { Middleware, PayloadAction } from "@reduxjs/toolkit";
import { IRootState } from "@src/app/store";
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
    //    'session/addMessage',
    "user/setUserId",
  ];

  const store = storeApi.getState() as unknown as IRootState;
  const userId = store.user.id;
  const sessionId = store.session.id;

  // Use a type assertion to treat the action as PayloadAction<any> when needed
  const payloadAction = action as PayloadAction<any>;
  if (!excludedActionTypes.includes(payloadAction.type)) {
    // Assuming updateFirestore is an async function that updates Firestore based on the current state
    //console.log(`storeReduxState: ${JSON.stringify(store.feedback, null, 2)}`);
    //console.log(`storeReduxState: ${JSON.stringify(store.solution, null, 2)}`);
    storeReduxState(store.feedback, userId, sessionId);
    storeReduxState(store.question, userId, sessionId);
    storeReduxState(store.session, userId, sessionId);
    storeReduxState(store.solution, userId, sessionId);
    storeReduxState(store.user, userId, sessionId);
  }

  return next(action);
};

export default stateMiddleware;
