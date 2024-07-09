import { Middleware, PayloadAction } from "@reduxjs/toolkit";
import { updateMode } from "../firebase/service/SessionService";
import { IRootState } from "@src/store/store";

// Define a middleware to perform actions after setMode is dispatched
const modeMiddleware: Middleware = (storeApi) => (next) => (action) => {
  // Pass all actions through by default
  const payloadAction = action as PayloadAction<any>;
  const result = next(action);
  const store = storeApi.getState() as unknown as IRootState;
  const sessionId = store.session.id;
  // Check if the action is setMode
  if (payloadAction.type === "session/setMode") {
    //console.log(`Mode set to: ${payloadAction.payload}`);
    updateMode(sessionId, {
      name: store.session.mode,
      time: new Date().toISOString(),
    });
  }
  return result;
};

export default modeMiddleware;
