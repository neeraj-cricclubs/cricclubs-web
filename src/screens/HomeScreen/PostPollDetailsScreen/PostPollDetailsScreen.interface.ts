export interface PostData {
  postId: string;
  content: string;
  imageUrl: string;
  videoUrl: string;
  title: string;
  createdTime: string;
  likedCount: string;
  disLikedCount: string;
  sharesCount: string;
  commentsCount: string;
  timeDifference: string;
  shareWith: string;
  feedDisplayReason: string;
  postUserId: number;
  postUserName: string;
  postUserProfilePicPath: string;
  postLeagueId: number;
  postLeagueName: string;
  postLeagueLogoFilePath: string;
  isLiked: string;
  isDisLiked: string;
  imageMeta: string;
  titleMeta: string;
  descMeta: string;
  imageUrlMeta: string;
  matchId: number;
  clubId: number;
  pollId: number;
  sendCricClubsNotifications: number;
  pollsData: PollsData;
  pollsResponse: any;
  disableOnClickHashTag: boolean;
  hashTags: string[];
}

export interface PollsData {
  id: number;
  title: string;
  pollDesc: any;
  imageUrlsStr: string;
  imageUrls: any;
  options: any;
  pollOptions: PollOption[];
  status: number;
  pollVotes: number;
  createdBy: number;
  updatedBy: number;
  createdUserName: string;
  profileImagePath: string;
}

export interface PollOption {
  id: number;
  pollId: number;
  pollOption: string;
}
