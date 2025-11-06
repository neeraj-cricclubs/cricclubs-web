// utils/triggerForceUpdate.ts

import store from "../../../store/store";
import { glRLog } from "../../constants";
import { rcc } from "../useRenderCounter";
import { bumpComponentVersion } from "./selectiveForceUpdateSlice";

export const triggerForceUpdate = (componentNames: string[]) => {
  glRLog('useSelectiveForceUpdate Initiating force update on ', componentNames);
  if (global._glRedux && !global._glRedux.useRedux) {
    store.dispatch(bumpComponentVersion(componentNames));
  }
};

/**
 * Function to force update the necessary components when creating a ball.
 */
export const triggerForceUpdateForCreateBall = () => {
  const componentNames = [
    rcc.scoringScreen,

    /*
      These components below are not needed to be included in the refresh list,
      since ScoringScreen contains all of these, and none of these components are memoized

      rcc.scoring.scoringCard, 
      rcc.scoring.lastBallDescription, 
      rcc.scoring.battingStats, rcc.scoring.bowlingStats, 
      rcc.scoring.scoringPanel, 
      rcc.scoring.scoringCardTeamComponent,
      rcc.scoring.undoButton,
      rcc.scoring.wicketButton,
    */
  ];

  // const componentNames = [rcc.scoringScreen];

  glRLog('triggerForceUpdateForCreateBall Initiating force update on ', ...componentNames);
  triggerForceUpdate(componentNames);
};
