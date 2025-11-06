import { HStack, Image, Pressable, Text, VStack } from "@gluestack-ui/themed";
import React, { useState } from "react";
import { Dimensions } from "react-native";
import { useSelector } from "react-redux";
import { deleteCommentsThunk } from "../../../api/thunks/HomeThunk";
import { HomeController } from "../../../controllers/HomeController";
import {
  PostComment,
  ReplyComment,
} from "../../../screens/HomeScreen/HomeScreen.interface";
import {
  setPosts,
  setSelectedCommentId,
} from "../../../store/slices/homeSlice";
import { dispatch, ReducerState } from "../../../store/store";
import { newDesignColors } from "../../../styles/colors";
import { RESOURCE_URL } from "../../../utils/constants";
import { getPostsList } from "../../../store/selector";

const windowWidth = Dimensions.get("window").width;

interface CommentProps {
  onClickProfile: () => void;
  hideReplyButton?: boolean;
  comment: PostComment | ReplyComment;
  setMessage?: (message: string) => void;
  setIsEditMessage: (value: boolean) => void;
  selectedReplyComment?: (comment: PostComment | ReplyComment) => void;
}

export const Comment = ({
  comment,
  onClickProfile,
  setMessage,
  setIsEditMessage,
  selectedReplyComment,
  hideReplyButton = false,
}: CommentProps) => {
  const homeController = new HomeController();

  const postsData = useSelector(getPostsList);
  const loginDetails = useSelector(
    (state: ReducerState) => state.login.loginDetails
  );
  const selectedPostId = useSelector(
    (state: ReducerState) => state.home.selectedPostId
  );
  const comments = useSelector((state: ReducerState) => state.home.comments);

  const [showReplies, setShowReplies] = useState<Record<string, boolean>>({});

  const toggleReplies = (commentId: string) => {
    setShowReplies((prev) => ({
      ...prev,
      [commentId]: !prev[commentId],
    }));
  };

  const hasReplies = (c: PostComment | ReplyComment): c is PostComment => {
    return "replies" in c && Array.isArray(c.replies);
  };

  return (
    <HStack mx={13} py={17} gap={12} w={"100%"}>
      <Image
        w={42}
        h={42}
        alt=""
        borderRadius={21}
        source={
          comment?.commentUserProfilePicPath
            ? {
                uri: `${RESOURCE_URL}${comment?.commentUserProfilePicPath}`,
              }
            : require("../../../../assets/default/user-cc.png")
        }
      />

      <VStack gap={5}>
        <HStack gap={4} alignItems="center">
          <Pressable onPress={onClickProfile}>
            <Text variant="semiBoldText12Black">
              {comment?.commentUserName}
            </Text>
          </Pressable>
          <Text variant="mediumText11DotColor">{comment?.timeDifference}</Text>
        </HStack>

        <HStack gap={8} alignItems="center">
          <Text
            variant="mediumText10DotColor"
            numberOfLines={2}
            w={windowWidth - 115}
          >
            {"content" in comment ? comment.content : comment.replyMessage}
          </Text>
          {!hideReplyButton && (
            <Pressable
              gap={3}
              alignItems="center"
              onPress={() =>
                homeController.likeDislikeComment({
                  commentId: comment?.commentId,
                  isLiked: comment?.isLiked,
                })
              }
            >
              <Image
                source={
                  comment?.isLiked === "1"
                    ? require("../../../../assets/icons/heart.png")
                    : require("../../../../assets/icons/heartOutline.png")
                }
                w={15}
                h={15}
                alt=""
                resizeMode="contain"
              />
              <Text variant="lightText10Black">
                {comment?.likedCount || "0"}
              </Text>
            </Pressable>
          )}
        </HStack>

        <HStack gap={10} alignItems="center">
          {!hideReplyButton && (
            <Pressable
              onPress={() => {
                selectedReplyComment?.(comment);
              }}
            >
              <Text variant="semiBoldText11DotColor">Reply</Text>
            </Pressable>
          )}

          {loginDetails?.userId === comment?.commentUserId && (
            <Pressable
              onPress={() => {
                if ("replies" in comment) {
                  setMessage?.(comment?.content);
                  dispatch(setSelectedCommentId(comment?.commentId));
                } else {
                  selectedReplyComment?.(comment);
                  dispatch(setSelectedCommentId(comment?.replyId));
                  setMessage?.(comment?.replyMessage);
                }
                setIsEditMessage(true);
              }}
            >
              <Text variant="semiBoldText11DotColor">Edit</Text>
            </Pressable>
          )}

          {loginDetails?.userId === comment?.commentUserId && (
            <Pressable
              onPress={async () => {
                await dispatch(
                  deleteCommentsThunk({
                    commentId: comment?.commentId ?? comment?.replyId,
                    postId: selectedPostId ?? "",
                  })
                );

                const updatedPostsData = postsData?.map((post) => {
                  if (post?.postId === selectedPostId) {
                    return {
                      ...post,
                      commentsCount: comments?.[selectedPostId]?.length - 1,
                    };
                  }
                  return post;
                });

                dispatch(setPosts(updatedPostsData));

                homeController.onPressComment({ postId: selectedPostId ?? "" });
              }}
            >
              <Text variant="semiBoldText11DotColor">Delete</Text>
            </Pressable>
          )}
        </HStack>

        {hasReplies(comment) && showReplies[comment.commentId] && (
          <VStack>
            {comment?.replies?.map((item) => (
              <Comment
                key={item.replyId}
                comment={item}
                hideReplyButton
                setMessage={setMessage}
                selectedReplyComment={(data) =>
                  selectedReplyComment?.({ ...data, content: comment?.content })
                }
                setIsEditMessage={setIsEditMessage}
                onClickProfile={onClickProfile}
              />
            ))}
          </VStack>
        )}

        {hasReplies(comment) && comment.replies.length > 0 && (
          <Pressable onPress={() => toggleReplies(comment.commentId)}>
            <HStack gap={5} alignItems="center">
              <VStack h={1} w={26} bg={newDesignColors.borderColor} />
              <Text variant="regularText14DotColor" fontSize={8}>
                {showReplies[comment.commentId]
                  ? "Hide replies"
                  : `View ${comment.replies.length} more replies`}
              </Text>
            </HStack>
          </Pressable>
        )}
      </VStack>
    </HStack>
  );
};
