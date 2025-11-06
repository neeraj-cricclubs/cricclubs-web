export const bowlingHeaderData = (seriesType: string) => {
  if (seriesType === '100b') return ['B', 'M', 'R', 'W', 'Econ'];
  else return ['O', 'M', 'R', 'W', 'Econ'];
};

export const bowlingHeaderDataWidth = [0.7, 0.7, 0.6, 0.6, 1];
