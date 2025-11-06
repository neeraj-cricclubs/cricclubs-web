import {OVERALL} from '../../../utils/strings';

export const filterLabels = {
  seriesType: 'Series Type',
  innings: 'Innings',
  year: 'Year',
};

export const getFilterHeaders = (data: {key: string; value: string}[]) => {
  return [
    {key: filterLabels?.seriesType, value: data?.[0]?.value ?? OVERALL},
    {
      key: filterLabels?.innings,
      value: data?.[1]?.value ?? OVERALL,
    },
    {
      key: filterLabels?.year,
      value: data?.[2]?.value ?? OVERALL,
    },
  ];
};
