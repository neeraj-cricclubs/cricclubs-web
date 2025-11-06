export const parseDate = (
  dateString: string,
  format: 'MM/DD/YYYY' | 'DD/MM/YYYY',
): Date | null => {
  const date = dateString?.split('/');
  if (date) {
    const [part1, part2, year] = date;
    if (!part1 || !part2 || !year) return null;

    if (format === 'MM/DD/YYYY') {
      return new Date(+year, +part1 - 1, +part2);
    }
    if (format === 'DD/MM/YYYY') {
      return new Date(+year, +part2 - 1, +part1);
    }
  }

  return null;
};

export const convertBallsToOvers = (balls: number): string => {
  const overs = Math.floor(balls / 6);
  const remainingBalls = balls % 6;
  return `${overs}.${remainingBalls}`;
};
