import { t } from "i18next";
import {
  BattingStat,
  BowlingStat,
  UserSocialDetails,
} from "../../../../../../../../interfaces/UserProfileInterface";

export const calculateTotals = (battingStats: BattingStat[]) => {
  if (!battingStats || !Array.isArray(battingStats)) {
    return { totalMatches: 0, totalRunsScored: 0 }; // Default values
  }

  return battingStats.reduce(
    (acc, stat) => {
      acc.totalMatches += stat.matches || 0;
      acc.totalRunsScored += stat.runsScored || 0;
      return acc;
    },
    { totalMatches: 0, totalRunsScored: 0 }
  );
};

export const calculateTotalWickets = (bowlingStats: BowlingStat[]) => {
  if (!bowlingStats || !Array.isArray(bowlingStats)) {
    return 0;
  }

  return bowlingStats.reduce((total, stat) => total + (stat.wickets || 0), 0);
};

export const connectionStatus = (
  userSocialDetails: Partial<UserSocialDetails> | undefined
) => {
  if (!userSocialDetails) return t("CONNECT");
  else if (userSocialDetails?.isConnected == "1") return t("CONNECTED");
  else if (userSocialDetails?.isConnectRequested == "1") return t("PENDING");
  else if (userSocialDetails?.isConnectRequestedBy == "1") return t("RESPOND");
  //   else if (Number(userSocialDetails?.isConnected) === 0) return CONNECT;
  return t("CONNECT");
};
