import { t } from "i18next";

export const followConnectText = (isConnected: number, isFollowing: number) => {
  if (isConnected === 0 && isFollowing === 0) return t("FOLLOW");
  else if (isConnected === 1 && isFollowing === 0) return t("FOLLOW");
  else if (isConnected === 0 && isFollowing === 1) return t("CONNECT");
  return t("FOLLOW");
};
