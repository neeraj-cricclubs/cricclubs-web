import moment from "moment";

export const isNotificationPaused = (expiryTime?: string): boolean => {
  if (!expiryTime) return false;

  const expiryDate = new Date(expiryTime);
  const currentDate = new Date();

  return currentDate < expiryDate;
};

export const formatUTCToLocal = (isoString: string): string => {
  return moment(isoString).local().format("MMM DD, YYYY, hh:mm A");
};
