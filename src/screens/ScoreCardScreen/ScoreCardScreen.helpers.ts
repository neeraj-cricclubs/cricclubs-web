import store from "../../store/store";

export const getMatchScorecardData = ({
  matchId,
  fixtureId,
  key,
}: {
  matchId?: number;
  fixtureId?: number;
  key: string;
}) => {
  const scoreCardSlice = store?.getState()?.scoreCardSlice;

  return matchId
    ? scoreCardSlice?.[matchId]?.data?.[key]
    : scoreCardSlice?.[fixtureId]?.data?.[key];
};
