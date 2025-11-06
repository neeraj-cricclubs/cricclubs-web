import { HStack, Pressable, Text, View } from "@gluestack-ui/themed";
import React from "react";
import { Alert, Linking, Platform } from "react-native";
import { check, PERMISSIONS, request, RESULTS } from "react-native-permissions";
import Share from "react-native-share";
import { useSelector } from "react-redux";
import Comment from "../../../../../assets/svgs/comment.svg";
import Like from "../../../../../assets/svgs/like.svg";
import LikeFilled from "../../../../../assets/svgs/likeFilled.svg";
import PostDisLike from "../../../../../assets/svgs/postDislike.svg";
import PostDislikeFilled from "../../../../../assets/svgs/postDislikeFilled.svg";
import ShareIcon from "../../../../../assets/svgs/shareGray.svg";
import {
  postLikeThunk,
  removeLikeThunk,
  sharePostThunk,
} from "../../../../api/thunks/HomeThunk";
import { ConditionalRender } from "../../../../components/ConditionalRender";
import { getSkipLogin } from "../../../../store/selector";
import {
  managePostLikes,
  managePostShares,
} from "../../../../store/slices/homeSlice";
import { setSessionExpired } from "../../../../store/slices/LoginSlice";
import { dispatch } from "../../../../store/store";
import { newDesignColors } from "../../../../styles/colors";
import { ActionItemProps, PostActionBarProps } from "./PostActionBar.interface";

const ActionItem = ({ icon, text, onPress, skipLogin }: ActionItemProps) => (
  <HStack alignItems="center" gap={8}>
    <Pressable
      onPress={() => {
        if (skipLogin) {
          dispatch(setSessionExpired(true));
        } else {
          onPress?.();
        }
      }}
    >
      {icon}
    </Pressable>
    <Text variant="semiBoldText11DotColor">{text}</Text>
  </HStack>
);

export const PostActionBar = ({
  postData,
  onPressComment,
}: PostActionBarProps) => {
  const skipLogin = useSelector(getSkipLogin);

  const onPressLikeHandler = () => {
    if (postData?.isLiked === "1") {
      dispatch(
        managePostLikes({
          likeOrDisLike: 1,
          postId: postData?.postId,
          type: "remove",
        })
      );
      dispatch(removeLikeThunk({ likeOrDislike: 1, postId: postData?.postId }));
    } else {
      if (postData?.isDisLiked === "1") {
        dispatch(postLikeThunk({ likeOrDislike: 0, postId: postData?.postId }));
        dispatch(
          managePostLikes({
            likeOrDisLike: 0,
            postId: postData?.postId,
            type: "remove",
          })
        );
      }
      dispatch(
        managePostLikes({
          likeOrDisLike: 1,
          postId: postData?.postId,
          type: "add",
        })
      );
      dispatch(postLikeThunk({ likeOrDislike: 1, postId: postData?.postId }));
    }
  };

  const onPressDislikeHandler = () => {
    if (postData?.isDisLiked === "1") {
      dispatch(postLikeThunk({ likeOrDislike: 0, postId: postData?.postId }));
      dispatch(
        managePostLikes({
          likeOrDisLike: 0,
          postId: postData?.postId,
          type: "remove",
        })
      );
    } else {
      if (postData?.isLiked === "1") {
        dispatch(
          managePostLikes({
            likeOrDisLike: 1,
            postId: postData?.postId,
            type: "remove",
          })
        );
        dispatch(
          removeLikeThunk({ likeOrDislike: 1, postId: postData?.postId })
        );
      }
      dispatch(postLikeThunk({ likeOrDislike: 0, postId: postData?.postId }));
      dispatch(
        managePostLikes({
          likeOrDisLike: 0,
          postId: postData?.postId,
          type: "add",
        })
      );
    }
  };

  const requestStoragePermission = async () => {
    let permission =
      Platform.OS === "android" && Platform.Version >= 33
        ? PERMISSIONS.ANDROID.READ_MEDIA_IMAGES
        : PERMISSIONS.ANDROID.READ_EXTERNAL_STORAGE; // Use READ_EXTERNAL_STORAGE instead

    if (Platform.OS === "ios") {
      permission = PERMISSIONS.IOS.PHOTO_LIBRARY;
    }

    const status = await check(permission);

    if (status === RESULTS.GRANTED) {
      return true;
    }

    if (status === RESULTS.DENIED) {
      const newStatus = await request(permission);
      return newStatus === RESULTS.GRANTED;
    }

    if (status === RESULTS.BLOCKED) {
      Alert.alert(
        "Permission Required",
        "Storage access has been blocked. Please enable it in settings.",
        [
          { text: "Cancel", style: "cancel" },
          { text: "Open Settings", onPress: () => Linking.openSettings() },
        ]
      );
      return false;
    }

    return false;
  };

  const sharePostHandler = async () => {
    const postUrl = `https://app.cricclubs.com/maintabs/post-details?postId=${postData?.postId}`;
    const message = `Sharing a Post from CricClubs ${postUrl}`;

    // console.log({ hasPermission });

    // if (!hasPermission) {
    //   console.log("Storage permission denied");
    //   return;
    // }
    dispatch(managePostShares({ postId: postData?.postId }));
    dispatch(sharePostThunk({ postId: postData?.postId }));

    if (Platform.OS === "web") {
      try {
        if (navigator.share) {
          await navigator
            .share({
              title: "Share Post",
              text: message,
              url: postUrl,
            })
            .then(() => {
              dispatch(managePostShares({ postId: postData?.postId }));
              dispatch(sharePostThunk({ postId: postData?.postId }));
            });
        } else {
          await navigator.clipboard.writeText(postUrl);
          alert("Post link copied to clipboard!");
        }
      } catch (error) {
        console.log("Web share failed:", error);
      }
    } else {
      try {
        Share.open({
          message: `Sharing a Post from CricClubs ${postUrl}`,
          title: "Share Post",
        })
          .then((res) => {
            if (res.success) {
            }
          })
          .catch((err) => console.log("Share error:", err));

        dispatch(managePostShares({ postId: postData?.postId }));
        dispatch(sharePostThunk({ postId: postData?.postId }));
      } catch (err) {
        console.log("Share Failed");
      }
    }
  };

  return (
    <View px={13} bg={newDesignColors.white}>
      <HStack
        pt={15}
        pb={13}
        borderTopWidth={1}
        borderColor={newDesignColors.borderColor}
        alignItems="center"
        justifyContent="space-between"
      >
        <HStack gap={12}>
          <ActionItem
            icon={
              <ConditionalRender
                condition={postData?.isLiked === "1"}
                ifTrue={<LikeFilled />}
                ifFalse={<Like />}
              />
            }
            text={postData?.likedCount}
            onPress={onPressLikeHandler}
            skipLogin={skipLogin}
          />
          <ActionItem
            icon={
              <ConditionalRender
                condition={postData?.isDisLiked === "1"}
                ifTrue={<PostDislikeFilled />}
                ifFalse={<PostDisLike />}
              />
            }
            text={postData?.disLikedCount}
            onPress={onPressDislikeHandler}
            skipLogin={skipLogin}
          />
          <ActionItem
            icon={<Comment />}
            text={postData?.commentsCount}
            onPress={() => {
              onPressComment?.();
            }}
            skipLogin={skipLogin}
          />
        </HStack>
        <ActionItem
          icon={<ShareIcon />}
          text={postData?.sharesCount}
          onPress={sharePostHandler}
          skipLogin={skipLogin}
        />
      </HStack>
    </View>
  );
};
