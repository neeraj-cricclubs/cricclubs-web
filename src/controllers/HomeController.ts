import { unwrapResult } from "@reduxjs/toolkit";
import {
  commentsThunk,
  createCommentsThunk,
  createReplyCommentsThunk,
  editCommentsThunk,
  likeDisLikecommentsThunk,
} from "../api/thunks/HomeThunk";
import { followUnFollowThunk } from "../api/thunks/userProfileThunk";
import {
  CommentResponse,
  PostCommentResponse,
  ReplyComment,
} from "../screens/HomeScreen/HomeScreen.interface";
import {
  setConnectionSuggestions,
  setHashTagPosts,
  setIsPostCommentLoading,
  setPostComments,
  setPosts,
} from "../store/slices/homeSlice";
import store, { dispatch } from "../store/store";

export class HomeController {
  constructor() {}

  getReduxData() {
    const totalState = store.getState();

    const connectionsSuggestions = totalState.home.connectionsSuggestions;
    const selectedPostId = totalState.home.selectedPostId ?? "";
    const selectedCommentId = totalState.home.selectedCommentId;
    const comments = totalState.home.comments;
    const posts = totalState.home.posts ?? [];
    const hashTagPosts = totalState.home.hashTagPosts ?? [];

    return {
      posts,
      comments,
      selectedPostId,
      selectedCommentId,
      connectionsSuggestions,
      hashTagPosts,
    };
  }

  async onPressFollow({ userId }: { userId: number }) {
    const res = unwrapResult(
      await dispatch(followUnFollowThunk({ userId, follow: "FOLLOW" }))
    );

    if (res?.responseState) {
      const filteredConnectionsSuggestions =
        this.getReduxData().connectionsSuggestions?.filter(
          (connection) => connection.userId !== userId
        );

      dispatch(setConnectionSuggestions(filteredConnectionsSuggestions));
    }
  }

  async onPressComment({
    postId,
    showLoading,
  }: {
    postId: string;
    showLoading?: boolean;
  }) {
    showLoading && dispatch(setIsPostCommentLoading(true));
    const res = await unwrapResult(await dispatch(commentsThunk({ postId })));
    dispatch(setPostComments(this.groupedData(res?.data)));
    showLoading && dispatch(setIsPostCommentLoading(false));
  }

  async onClickSendComment({
    message,
    setMessage,
    selectedReplyComment,
  }: {
    message: string;
    selectedReplyComment: any;
    setMessage: (data: string) => void;
  }) {
    // commentsCount
    if (selectedReplyComment) {
      const res = await unwrapResult(
        await dispatch(
          createReplyCommentsThunk({
            postId: this.getReduxData().selectedPostId ?? "",
            commentId: selectedReplyComment?.commentId,
            data: message,
          })
        )
      );

      if (res?.responseState) {
        setMessage("");

        this.onPressComment({
          postId: this.getReduxData().selectedPostId ?? "",
        });
      }
    } else {
      const res = await unwrapResult(
        await dispatch(
          createCommentsThunk({
            postId: this.getReduxData().selectedPostId ?? "",
            data: { content: message },
          })
        )
      );
      if (res?.responseState) {
        setMessage("");

        const hashTagPosts = [...(this.getReduxData().hashTagPosts ?? [])];

        if (hashTagPosts?.length) {
          const updatedHashTagPosts = hashTagPosts?.map((post) => {
            if (post?.postId === this.getReduxData().selectedPostId) {
              return {
                ...post,
                commentsCount:
                  this.getReduxData().comments?.[
                    this.getReduxData().selectedPostId
                  ]?.length + 1,
              };
            }
            return post;
          });

          dispatch(setHashTagPosts(updatedHashTagPosts));
        }

        const postsData = [...(this.getReduxData().posts ?? [])];

        const updatedPostsData = postsData?.map((post) => {
          if (post?.postId === this.getReduxData().selectedPostId) {
            return {
              ...post,
              commentsCount:
                this.getReduxData().comments?.[
                  this.getReduxData().selectedPostId
                ]?.length + 1,
            };
          }
          return post;
        });

        dispatch(setPosts(updatedPostsData));

        this.onPressComment({
          postId: this.getReduxData().selectedPostId ?? "",
        });
      }
    }
  }

  async likeDislikeComment({
    commentId,
    isLiked,
  }: {
    commentId: string;
    isLiked: string;
  }) {
    const data = {
      commentId,
      postId: this.getReduxData().selectedPostId ?? "",
    };

    if (isLiked === "0") {
      data.addLike = "1";
    } else {
      data.removeLike = "1";
    }

    const response = await unwrapResult(
      await dispatch(likeDisLikecommentsThunk(data))
    );

    if (response?.responseState) {
      // update likes count and isLiked
      this.updateLikes({
        postId: this.getReduxData().selectedPostId ?? "",
        isLiked,
        commentId,
      });
    }
  }

  async onClickEdit({
    message,
    setMessage,
    setIsEditMessage,
    setSelectedReplyComment,
  }: {
    message: string;
    setMessage: (data: string) => void;
    setIsEditMessage: (value: boolean) => void;
    setSelectedReplyComment: (value: null) => void;
  }) {
    const res = await unwrapResult(
      await dispatch(
        editCommentsThunk({
          postId: this.getReduxData().selectedPostId ?? "",
          commentId: this.getReduxData().selectedCommentId ?? "",
          data: { content: message },
        })
      )
    );

    if (res?.responseState) {
      setMessage("");
      setIsEditMessage(false);
      setSelectedReplyComment(null);
      this.onPressComment({
        postId: this.getReduxData().selectedPostId ?? "",
      });
    }
  }

  /**
   * utils */

  groupedData(data: CommentResponse) {
    return {
      [data.postId]: data?.comments?.map((comment: PostCommentResponse) => {
        const replies = data?.commentReplies?.filter(
          (reply: ReplyComment) => reply?.commentId === comment?.commentId
        );
        return {
          ...comment,
          replies: replies?.map((reply: ReplyComment) => ({
            replyId: reply?.replyId,
            replyMessage: reply?.replyMessage,
            createdTime: reply?.createdTime,
            timeDifference: reply?.timeDifference,
            commentUserId: reply?.commentUserId,
            commentUserName: reply?.commentUserName,
            commentUserProfilePicPath: reply?.commentUserProfilePicPath,
          })),
        };
      }),
    };
  }

  updateLikes({
    postId,
    isLiked,
    commentId,
  }: {
    postId: string;
    isLiked: string;
    commentId: string;
  }) {
    if (this.getReduxData().comments?.hasOwnProperty(postId)) {
      const comments = this.getReduxData().comments?.[postId];

      const updatedComments = comments?.map((comment) => {
        if (comment?.commentId === commentId) {
          const newComment = { ...comment };

          if (isLiked === "0") {
            newComment.isLiked = "1";
            newComment.likedCount = `${Number(newComment.likedCount) + 1}`;
          } else {
            newComment.isLiked = "0";
            newComment.likedCount = `${Number(newComment.likedCount) - 1}`;
          }

          return newComment;
        }

        return comment;
      });

      dispatch(
        setPostComments({
          ...this.getReduxData().comments,
          [postId]: updatedComments,
        })
      );
    } else {
      return { error: "postId not found" };
    }
  }
}
