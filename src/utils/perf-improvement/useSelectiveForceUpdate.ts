import { useEffect, useReducer, useRef } from "react";
import { useDispatch, useSelector } from "react-redux";
import { registerComponent } from "./forceUpdate/selectiveForceUpdateSlice";
import { useRenderCounter } from "./useRenderCounter";
import { glRLog, shouldUseReduxForScoring } from "../constants";

export const useSelectiveForceUpdate = (componentName: string) => {
    // Optionally, add the render counter, to avoid adding multiple things
    useRenderCounter(componentName);

    const dispatch = useDispatch();
    const version = useSelector((state) => state.forceUpdate[componentName]);
  
    // Force update trigger (internal state update)
    const [, forceUpdate] = useReducer((x) => x + 1, 0);
    const lastVersionRef = useRef(version);
  
    useEffect(() => {
      if (!shouldUseReduxForScoring()) {
        dispatch(registerComponent(componentName));
      }
    }, [componentName, dispatch]);
  
    useEffect(() => {
      if (version !== undefined && version !== lastVersionRef.current) {
        // glRLog('useSelectiveForceUpdate', 'triggered force update on', componentName);
        lastVersionRef.current = version;
        forceUpdate();
      }
    }, [version]);
  
    return null; // You don’t call anything, just add this to trigger re-renders
  };