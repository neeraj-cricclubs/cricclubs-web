import { getBuildVersion, getCurrentTimestamp, platform } from "../common";

export const eventUtils = () => {
  return {
    timestamp: getCurrentTimestamp(),
    app_version: getBuildVersion(),
    platform: platform(),
  };
};

interface AdditionalFields {
  [key: string]: string | number | boolean | undefined;
}

export const generateEvent = (
  eventName: string,
  screenName: string,
  additionalFields: AdditionalFields = {}
) => {
  return {
    event_name: eventName,
    screen_name: screenName,
    ...eventUtils(),
    ...additionalFields,
  };
};
