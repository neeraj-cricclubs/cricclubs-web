import {PlayerStats} from '../../../../../interfaces/LeaguesInterface';

export const groupDataByType = (data: PlayerStats) => {
  const initialAcc = {
    Batting: [],
    Bowling: [],
    Feilding: [],
    Rankings: [],
  };

  return data?.reduce((acc, item) => {
    if (!acc[item.type]) {
      acc[item.type] = [];
    }
    acc[item.type].push(item);
    return acc;
  }, initialAcc);
};
