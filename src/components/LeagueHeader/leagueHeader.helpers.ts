export const playersCount = ({
  approvePlayersCount,
  profileClaimsCount,
}: {
  approvePlayersCount: null | number;
  profileClaimsCount: null | number;
}): number => {
  return (approvePlayersCount || 0) + (profileClaimsCount || 0);
};
