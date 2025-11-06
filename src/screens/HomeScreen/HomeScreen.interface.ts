export interface PollOption {
  id: number;
  pollId: number;
  pollOption: string;
}

export interface Poll {
  id: number;
  title: string;
  pollDesc: string | null;
  imageUrlsStr: string;
  imageUrls: string | null;
  options: string | null;
  pollOptions: PollOption[];
  status: number;
  pollVotes: number;
  createdBy: number;
  updatedBy: number;
  createdUserName: string;
  profileImagePath: string;
}

export interface PollResponse {
  pollId: number;
  optionSelected: number;
  pollsPercentage: number;
}

export interface Post {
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
  postLeaguePageId: string;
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
  pollsData: Poll;
  hashTags?: string[];
  pollsResponse?: { [key: number]: PollResponse };
  id?: string;
  type?: string;
  disableOnClickHashTag?: boolean;
}

export interface RenderPostsProps {
  item: Post;
  index: number;
}

export interface ReplyComment {
  commentId: string;
  replyId: string;
  replyMessage: string;
  createdTime: string;
  timeDifference: string;
  commentUserId: number;
  commentUserName: string;
  commentUserProfilePicPath: string;
}

export interface PostCommentResponse {
  commentId: string;
  content: string;
  createdTime: string;
  timeDifference: string;
  commentUserId: number;
  commentUserName: string;
  commentUserProfilePicPath: string;
  likedCount: string;
  isLiked: string;
}

export interface PostComment extends PostCommentResponse {
  replies: ReplyComment[];
}

export interface CommentResponse {
  postId: string;
  comments: PostCommentResponse[];
  commentReplies: ReplyComment[];
}

export interface GroupedComments {
  [postId: string]: PostComment[];
}
