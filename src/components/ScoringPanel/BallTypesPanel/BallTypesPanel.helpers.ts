import {MatchData} from './BallTypesPanel.interfaces';

export const checkIgnoreExtrasFlag = (data: MatchData): boolean => {
  const {currentOver, ignoreExtrasLastOvers, totalOvers} = data;
  return ignoreExtrasLastOvers <= totalOvers - currentOver;
};
