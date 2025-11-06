import { useEffect } from "react";
import { AppState } from "react-native";
import { setAppState } from "../store/slices/LoginSlice";
import { dispatch } from "../store/store";

/**
 * Custom hook to track app state changes and store as boolean.
 */
const useAppState = () => {
  useEffect(() => {
    const handleAppStateChange = (nextAppState: string) => {
      const isActive = nextAppState === "active";
      dispatch(setAppState(isActive));
    };

    const subscription = AppState.addEventListener(
      "change",
      handleAppStateChange
    );

    return () => {
      subscription.remove();
    };
  }, [dispatch]);
};

export default useAppState;
