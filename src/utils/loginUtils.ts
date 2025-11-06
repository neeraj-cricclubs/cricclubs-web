import { LoginDetails } from "../store/slices/LoginSlice";

export const transformToLoginDetails = (data: any): LoginDetails => {
  return {
    academyClubId: 0, // Not present in response, default to 0 or fetch from elsewhere
    authToken: "", // Not present in response, needs to be handled separately
    countryCode: "", // Not present in response, default to empty
    currentPlayer: null, // No direct mapping
    email: data?.email || "",
    fName: data?.firstName || "",
    isGlobalUser: 0, // Not present in response, default to 0
    isStreamingAllowed: 0, // Not present in response, default to 0
    lName: data?.lastName || "",
    mergePlayers: null, // No direct mapping
    phone: data?.phone || "",
    playerId: data?.playerID || 0,
    profileImage: data?.profileImagePath || "",
    userId: data?.userId || 0,
    userName: data?.email || "", // No username field, using email as a fallback
    userTypeMap: null, // No direct mapping
  };
};
