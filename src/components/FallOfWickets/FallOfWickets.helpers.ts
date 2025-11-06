export const formatScoreData = (data: string): [string, string] | null => {
  const match = data.match(/^([^\(]+)\s\(([^)]+)\)$/);

  if (match) {
    const score = match[1].trim();
    const overs = match[2].trim();
    return [score, overs];
  }

  // Return null if the format doesn't match
  return null;
};
