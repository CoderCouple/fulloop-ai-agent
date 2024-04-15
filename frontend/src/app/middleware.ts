import { Middleware, PayloadAction } from "@reduxjs/toolkit";
import { IRootState } from "@src/app/store";
import { storeReduxState } from "../firebase/service/SessionService";

const firestoreMiddleware: Middleware = (storeApi) => (next) => (action) => {
  
    // const clerkUser = useUser();
    // const userSession = useSession();

    const excludedActionTypes = [
        'session/setLanguage', 
        'session/setToken', 
        'session/setTotalTime', 
        'session/setSessionId', 
        'session/updateTime',
        'session/addMessage',
        'user/setUserId'

    ];
  
    const store = storeApi.getState() as unknown as IRootState;
    const userId = store.user.id
    const SessionId = store.session.id

    // Use a type assertion to treat the action as PayloadAction<any> when needed
    const payloadAction = action as PayloadAction<any>;
    
    if (!excludedActionTypes.includes(payloadAction.type)) {
      // Assuming updateFirestore is an async function that updates Firestore based on the current state
      storeReduxState(storeApi.getState().feedback, userId, SessionId);
      storeReduxState(storeApi.getState().question, userId, SessionId);
      storeReduxState(storeApi.getState().session, userId, SessionId);
      storeReduxState(storeApi.getState().solution, userId, SessionId);
      storeReduxState(storeApi.getState().user, userId, SessionId);
    }
  
    return next(action);
  };

export default firestoreMiddleware;

