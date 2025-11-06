export interface ConnectionSuggestionsProps {
  userId: number;
  firstName: string;
  lastName: string;
  profilePicPath: string;
  location: string;
  followersCount: string; // Assuming the API returns this as a string
  claimStatus: "notVerified" | "Verified"; // If only these two values are possible
  isFollowing: "0" | "1"; // Assuming "0" and "1" are string representations
}

export interface UserList {
  userId: number;
  firstName: string;
  lastName: string;
  profilePicPath: string;
  location: string;
  isFollowing: "0" | "1"; // "0" = not following, "1" = following
  isConnectRequested: "0" | "1"; // "0" = not requested, "1" = requested
  isConnected: "0" | "1"; // "0" = not connected, "1" = connected
  connectedCount: string; // Assuming it's a string representation of a number
  claimStatus: "notVerified" | "Verified"; // Assuming "verified" could also be a pos
}

export interface LeaguesList {
  clubId: number; // Unique identifier for the club
  clubName: string; // Name of the club
  pageId: string; // UUID representing the page ID
  logoFilePath: string; // Path to the club's logo file
  location: string; // Club's location, e.g., city, state, country
  sport: string; // Type of sport the club is associated with
  followersCount: number; // Number of followers the club has
  isFollowing: 0 | 1; // 0 = not following, 1 = following
}

export interface AcademyList {
  clubId: number; // Unique identifier for the club
  clubName: string; // Name of the club
  pageId: string; // UUID for the page
  logoFilePath: string; // Path to the club's logo
  location: string; // Club's location (can be empty)
  followersCount: number; // Number of followers
  isFollowing: 0 | 1; // Ind
}
