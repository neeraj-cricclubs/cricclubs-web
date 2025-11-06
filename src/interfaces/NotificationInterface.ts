export interface NotificationsList {
  socialList: SocialList[];
  matchList: MatchList[];
}

export interface SocialList {
  notificationId: string;
  loggedInUserId: number;
  userId: number;
  firstName: string;
  notificationDate: string;
  profilePicPath: string;
  readUnreadStatus: number;
  message: string;
  messageType: string;
  clubId: number;
  matchId: number;
  fixtureId: number;
  teamId: number;
  postId: string;
  pollId: number;
  commentId: string;
  pageName: string;
  timeDifference: string;
  lastName: string;
}

export interface MatchList {
  notificationId: string;
  loggedInUserId: number;
  userId: number;
  firstName: string;
  notificationDate: string;
  profilePicPath: string;
  readUnreadStatus: number;
  message: string;
  messageType: string;
  clubId: number;
  matchId: number;
  fixtureId: number;
  teamId: number;
  postId: string;
  pollId: number;
  commentId: string;
  pageName: string;
  timeDifference: string;
  lastName: string;
}

export interface NotificationPauseTime {
  pauseTime: string;
  expiryTime: string;
}

export type PauseTime =
  | "off"
  | "15minutes"
  | "1hour"
  | "4hours"
  | "8hours"
  | "1week"
  | "1month";

export type PreferenceKey =
  | "posts"
  | "likes"
  | "comments"
  | "commentLikesandReplies"
  | "followers"
  | "connections"
  | "messages"
  | "groupMessages"
  | "groupNotifications";

export interface NotificationPreferences {
  preferenceType: PreferenceKey;
  preferenceValue: string;
}
