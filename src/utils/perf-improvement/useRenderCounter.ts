import { RouteChangeContextData } from "@sentry/react-native/dist/js/tracing/types";
import { useCallback, useEffect, useRef, useState } from "react";
import { isRenderCounterLoggingEnabled } from "../constants";

const _allRenderCounts = {};
const _allCountingStatuses = {};
const _listeners = new Set();

const notifyListeners = () => {
  _listeners.forEach(listener => listener());
};

const renderCounterComponents = {
  scoringScreen: 'scoringScreen',
  scoring: {
    toss: "toss",
    unsavedBallsModal: "unsavedBallsModal",
    scoringCard: "scoringCard",
    scoringCardTeamComponent: "scoringCardTeamComponent",
    lastBallDescription: "lastBallDescription",
    battingStats: "battingStats",
    bowlingStats: "bowlingStats",
    scoringPanel: "scoringPanel",
    undoButton: "undoButton",
    wicketButton: "wicketButton",
    actionsScreen: "actionsScreen",
    
    addRemoveTeam1PlayersScreen: "addRemoveTeam1PlayersScreen",
    addRemoveTeam2PlayersScreen: "addRemoveTeam2PlayersScreen",
    addRemovePlayersScreen: "addRemovePlayersScreen",
    
  }
  
}

export const rcc = renderCounterComponents;

const _rccLog = (componentName, ...args) => {
  isRenderCounterLoggingEnabled(componentName) && console.log('glRedux:: ', "rcc", ...args);
}

export const useRenderCounter = (componentName, autoStart = true) => {
  const rccLog = (args) => {
    _rccLog(componentName, ...args);
  }

  if (!componentName || typeof componentName !== 'string') {
    rccLog('Requires a unique string "componentName" argument.');
    return {
      isCounting: false,
      startCounter: () => console.error('Invalid component name for startCounter'),
      pauseCounter: () => console.error('Invalid component name for pauseCounter'),
      resetCounter: () => console.error('Invalid component name for resetCounter')
    };
  }

  if (_allRenderCounts[componentName] === undefined) {
    _allRenderCounts[componentName] = 0;
  }
  if (_allCountingStatuses[componentName] === undefined) {
    _allCountingStatuses[componentName] = false;
  }

  const currentIsCountingRef = useRef(_allCountingStatuses[componentName]);

  const currentIsCounting = () => { 
    return currentIsCountingRef.current;
  };
  
  const setCurrentIsCounting = (val) => {
    currentIsCountingRef.current = val;
  }

  const [, forceUpdate] = useState(0);

  useEffect(() => {
    if (autoStart) {
      startRCCounter();
    }

    return () => {
      if (autoStart) {
        resetRCCounter();
      }
    }
  }, [])

  useEffect(() => {
    if (_allCountingStatuses[componentName]) {
      _allRenderCounts[componentName] += 1;
      rccLog(`[${componentName}] Component rendered. Current render count:`, _allRenderCounts[componentName]);
    }
  });

  useEffect(() => {
    const listener = () => {
      if (currentIsCounting() !== _allCountingStatuses[componentName]) {
        setCurrentIsCounting(_allCountingStatuses[componentName]);
      }
      forceUpdate(prev => prev + 1);
    };
    _listeners.add(listener);
    return () => {
      _listeners.delete(listener);
    };
  }, [componentName, currentIsCounting]);

  const startRCCounter = useCallback((name = componentName) => {
    if (_allCountingStatuses[name] !== true) {
      _allCountingStatuses[name] = true;
      rccLog(`[${name}] Render counter started.`);
      notifyListeners();
    }
  }, []);

  const pauseRCCounter = useCallback((name = componentName) => {
    if (_allCountingStatuses[name] !== false) {
      _allCountingStatuses[name] = false;
      rccLog(`[${name}] Render counter paused. Final count:`, _allRenderCounts[name] || 0);
      notifyListeners();
    }
  }, []);

  const resetRCCounter = useCallback((name = componentName) => {
    _allRenderCounts[name] = 0;
    _allCountingStatuses[name] = false;
    rccLog(`[${name}] Render counter reset. Count is now 0.`);
    notifyListeners();
  }, []);

  return {
    isCounting: currentIsCounting(),
    startRCCounter,
    pauseRCCounter,
    resetRCCounter,
  };
};