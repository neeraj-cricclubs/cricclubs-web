import {MyMatchDetails} from '../../store/slices/myMatchesSlice';

export const getSeriesList = (data: MyMatchDetails[]) => [
  {seriesId: -1, seriesName: 'All Series', clubId: -1},
  ...(data?.map(item => ({
    seriesId: item?.seriesId,
    seriesName: item?.seriesName,
    clubId: item?.clubId,
  })) ?? []),
];
