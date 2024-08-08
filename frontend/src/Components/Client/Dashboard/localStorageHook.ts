import { useCallback } from "react";
import { PayloadAction, ActionCreatorWithPayload } from "@reduxjs/toolkit";

interface LocalStorageHook {
  setLocalStorageAndDispatch: (
    itemName: string,
    itemValue: string,
    dispatch: (action: PayloadAction<string>) => void,
    actionCreator: ActionCreatorWithPayload<string>
  ) => void;
  getLocalStorageAndDispatch: (
    itemName: string,
    dispatch: (action: PayloadAction<string>) => void,
    actionCreator: ActionCreatorWithPayload<string>
  ) => void;
  clearLocalStorage: () => void
}

export const useLocalStorageHook = (): LocalStorageHook => {
  const setLocalStorageAndDispatch = useCallback(
    (
      itemName: string,
      itemValue: string,
      dispatch: (action: PayloadAction<string>) => void,
      actionCreator: ActionCreatorWithPayload<string>
    ) => {
      localStorage.setItem(itemName, itemValue);
      dispatch(actionCreator(itemValue));
    },
    []
  );

  const getLocalStorageAndDispatch = useCallback(
    (
      itemName: string,
      dispatch: (action: PayloadAction<string>) => void,
      actionCreator: ActionCreatorWithPayload<string>
    ) => {
      const itemValue = localStorage.getItem(itemName);
      if (itemValue !== null) {
        dispatch(actionCreator(itemValue));
      }
    },
    []
  );

  const clearLocalStorage = () => {
    localStorage.clear()
  }

  return {
    setLocalStorageAndDispatch,
    getLocalStorageAndDispatch,
    clearLocalStorage
  };
};
