// import analytics from "@react-native-firebase/analytics";

interface CustomEventParams {
  event: string;
  payload: Record<string, any>;
  user_id?: string;
}

// Initialize analytics instance once
// const analyticsInstance = getAnalytics(getApp());

export const customEvent = async ({
  event,
  payload,
  user_id,
}: CustomEventParams) => {
  // const userId = await getStoredValueForKey(AUTH);
  // const country = await getStoredValueForKey("country");
  // if (userId || user_id) {
  //   analytics().setUserId(user_id || userId);
  // }
  // analytics().logEvent(event, { ...payload, country });
};
