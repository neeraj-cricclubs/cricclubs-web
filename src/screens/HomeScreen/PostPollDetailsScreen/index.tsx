import {
  Actionsheet,
  ActionsheetBackdrop,
  ActionsheetContent,
  ActionsheetDragIndicator,
  ActionsheetDragIndicatorWrapper,
  Box,
  HStack,
  Image,
  Pressable,
  ScrollView,
  Text,
  useToast,
  VStack,
} from "@gluestack-ui/themed";
import { NavigationProp, RouteProp } from "@react-navigation/native";
import React, {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import Carousel from "react-native-reanimated-carousel";
import RenderHTML from "react-native-render-html";
import { fonts } from "../../../../config/tokens";
import { ConditionalRender } from "../../../components/ConditionalRender";
import { AppStackParamList } from "../../../routes/AppStack";
import { colors, newDesignColors } from "../../../styles/colors";
import { getProfileImageUrl, width } from "../../../utils/common";
// Note: SVG imports may need to be configured in your project
import { ImageZoom } from "@likashefqet/react-native-image-zoom";
import { unwrapResult } from "@reduxjs/toolkit";
import { t } from "i18next";
import { Platform, StyleProp, ViewStyle } from "react-native";
import { useSelector } from "react-redux";
import PostDisLike from "../../../../assets/svgs/dislikeWhite.svg";
import LikeFilled from "../../../../assets/svgs/likeFilled.svg";
import Like from "../../../../assets/svgs/likeWhite.svg";
import Comment from "../../../../assets/svgs/messageWhite.svg";
import PostDislikeFilled from "../../../../assets/svgs/postDislikeFilled.svg";
import { blockUnblockUserThunk } from "../../../api/thunks/chatThunk";
import {
  deletePollThunk,
  deletePostThunk,
  pollDetailsHandlerThunk,
  postLikeThunk,
  removeLikeThunk,
  reportPostThunk,
} from "../../../api/thunks/HomeThunk";
import {
  ActionSheetComponent,
  ActionSheetComponentRefProps,
} from "../../../components/ActionSheetComponent";
import { ConfirmationModal } from "../../../components/ConfirmationModal";
import { DeleteModal } from "../../../components/DeleteModal";
import { ShowToast } from "../../../components/ShowToast";
import { getSkipLogin, getUserLoginDetails } from "../../../store/selector";
import { managePostLikes } from "../../../store/slices/homeSlice";
import { setSessionExpired } from "../../../store/slices/LoginSlice";
import { dispatch, ReducerState } from "../../../store/store";
import { ActionItemProps } from "../PostCard/PostActionBar/PostActionBar.interface";
import { PollComponent } from "./PollComponent";
import { PostData } from "./PostPollDetailsScreen.interface";

let FastImage: any;
if (Platform.OS !== "web") {
  FastImage = require("react-native-fast-image").default;
}

interface ImageCarouselProps {
  images: string[];
  currentIndex: number;
  onIndexChange: (index: number) => void;
  style?: StyleProp<ViewStyle>;
}

interface UserProfileProps {
  name: string;
  logoPath: string;
  variant?: "white" | "black";
}

interface ContentRendererProps {
  content: string;
  maxHeight?: number;
  hashTags?: string[];
  showReadMore?: boolean;
  theme: "light" | "dark";
  onReadMorePress?: () => void;
  onPressHashTag?: (item: any) => void;
}

interface ReadMoreProps {
  onPress?: () => void;
}

interface ActionBarProps {
  comments: any;
  postData: PostData;
  skipLogin: boolean;
  onPressComment?: () => void;
  onPostDataUpdate?: (updatedData: PostData) => void;
}

const ImageCarousel: React.FC<ImageCarouselProps> = ({
  images,
  currentIndex,
  onIndexChange,
  style,
}) => {
  if (images.length === 0) return null;

  return (
    <VStack mt={91} style={style}>
      <Carousel
        width={width}
        height={375}
        data={images}
        scrollAnimationDuration={500}
        enabled={images.length > 1}
        pagingEnabled={images.length > 1}
        onSnapToItem={onIndexChange}
        onConfigurePanGesture={(gestureChain) =>
          images.length > 1
            ? gestureChain.activeOffsetX([-10, 10]).failOffsetY([-5, 5])
            : gestureChain.enabled(false)
        }
        renderItem={({ item, index }: { item: string; index: number }) => (
          <ImageZoom
            doubleTapScale={3}
            uri={getProfileImageUrl(item)}
            width={width}
            height={375}
            resizeMode="contain"
            isDoubleTapEnabled={true}
          />
        )}
      />
      {images.length > 1 && (
        <HStack justifyContent="center" alignItems="center" gap={4} mt={34}>
          {images.map((_, index) => (
            <Box
              key={index}
              width={6}
              height={6}
              borderRadius={6}
              bg={
                currentIndex === index
                  ? colors.primaryColor1
                  : colors.dividerColor
              }
            />
          ))}
        </HStack>
      )}
    </VStack>
  );
};

export const UserProfile: React.FC<UserProfileProps> = ({
  logoPath,
  name,
  variant = "white",
}) => (
  <HStack gap={9} alignItems="center">
    {Platform.OS === "web" ? (
      <Image
        source={{ uri: getProfileImageUrl(logoPath) }}
        style={{ height: 35, width: 35, borderRadius: 35 }}
      />
    ) : (
      <FastImage
        source={{ uri: getProfileImageUrl(logoPath) }}
        style={{ height: 35, width: 35, borderRadius: 35 }}
      />
    )}

    <Text
      variant={
        variant === "white" ? "semiBoldText11White" : "semiBoldText11Black"
      }
    >
      {name}
    </Text>
  </HStack>
);

const getHtmlTagStyles = (theme: "light" | "dark") => {
  const isLight = theme === "light";
  const textColor = isLight ? newDesignColors.black : newDesignColors.white;
  const fontFamily = isLight
    ? fonts.secondary_semi_bold
    : fonts.secondary_medium;
  const fontSize = isLight ? 12 : 11;
  const fontWeight = isLight ? ("600" as const) : ("400" as const);

  return {
    p: {
      fontSize,
      fontWeight,
      lineHeight: 20,
      color: textColor,
      fontFamily,
      padding: 0,
      margin: 0,
    },
    a: {
      color: textColor,
      textDecorationLine: "none" as const,
      padding: 0,
      margin: 0,
    },
    span: {
      color: textColor,
      padding: 0,
      margin: 0,
    },
  };
};

const ReadMore: React.FC<ReadMoreProps> = ({ onPress }) => (
  <Pressable alignSelf="center" onPress={onPress} mb={8}>
    <Text variant="mediumText11Primary">Read more</Text>
  </Pressable>
);

const ContentRenderer: React.FC<ContentRendererProps> = ({
  theme,
  content,
  hashTags,
  maxHeight,
  onPressHashTag,
  onReadMorePress,
  showReadMore = false,
}) => {
  const containerStyle = maxHeight
    ? { maxHeight, overflow: "hidden" as const }
    : {};

  return (
    <VStack maxWidth={theme === "light" ? "100%" : width - 92}>
      <Box {...containerStyle}>
        <RenderHTML
          contentWidth={width}
          source={{ html: content }}
          ignoredStyles={["backgroundColor", "color"]}
          tagsStyles={getHtmlTagStyles(theme)}
        />
      </Box>
      {showReadMore && <ReadMore onPress={onReadMorePress} />}
      {(hashTags?.length ?? 0) > 0 && (
        <HStack gap={5} flexWrap="wrap" maxWidth={width - 92}>
          {hashTags?.map((item) => (
            <Pressable onPress={() => onPressHashTag?.(item)}>
              <Text variant="semiBoldText11Primary">{item}</Text>
            </Pressable>
          ))}
        </HStack>
      )}
    </VStack>
  );
};

const ActionItem: React.FC<ActionItemProps> = ({
  icon,
  text,
  onPress,
  skipLogin,
}) => (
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

const ActionBar: React.FC<ActionBarProps> = ({
  postData,
  skipLogin,
  onPostDataUpdate,
  onPressComment,
  comments,
}) => {
  const onPressLikeHandler = () => {
    let updatedPostData = { ...postData };

    if (postData?.isLiked === "1") {
      // Remove like
      updatedPostData.isLiked = "0";
      updatedPostData.likedCount = String(
        Math.max(0, parseInt(postData?.likedCount || "0") - 1)
      );

      dispatch(
        managePostLikes({
          likeOrDisLike: 1,
          postId: postData?.postId,
          type: "remove",
        })
      );
      dispatch(removeLikeThunk({ likeOrDislike: 1, postId: postData?.postId }));
    } else {
      // Add like
      updatedPostData.isLiked = "1";
      updatedPostData.likedCount = String(
        parseInt(postData?.likedCount || "0") + 1
      );

      if (postData?.isDisLiked === "1") {
        // Remove dislike first
        updatedPostData.isDisLiked = "0";
        updatedPostData.disLikedCount = String(
          Math.max(0, parseInt(postData?.disLikedCount || "0") - 1)
        );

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

    onPostDataUpdate?.(updatedPostData);
  };

  const onPressDislikeHandler = () => {
    let updatedPostData = { ...postData };

    if (postData?.isDisLiked === "1") {
      // Remove dislike
      updatedPostData.isDisLiked = "0";
      updatedPostData.disLikedCount = String(
        Math.max(0, parseInt(postData?.disLikedCount || "0") - 1)
      );

      dispatch(postLikeThunk({ likeOrDislike: 0, postId: postData?.postId }));
      dispatch(
        managePostLikes({
          likeOrDisLike: 0,
          postId: postData?.postId,
          type: "remove",
        })
      );
    } else {
      // Add dislike
      updatedPostData.isDisLiked = "1";
      updatedPostData.disLikedCount = String(
        parseInt(postData?.disLikedCount || "0") + 1
      );

      if (postData?.isLiked === "1") {
        // Remove like first
        updatedPostData.isLiked = "0";
        updatedPostData.likedCount = String(
          Math.max(0, parseInt(postData?.likedCount || "0") - 1)
        );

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

    onPostDataUpdate?.(updatedPostData);
  };

  return (
    <VStack gap={20}>
      <ActionItem
        icon={
          <ConditionalRender
            condition={postData?.isLiked === "1"}
            ifTrue={<LikeFilled />}
            ifFalse={<Like />}
          />
        }
        text={postData?.likedCount || "0"}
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
        text={postData?.disLikedCount || "0"}
        onPress={onPressDislikeHandler}
        skipLogin={skipLogin}
      />

      <ActionItem
        icon={<Comment />}
        text={
          comments?.[postData?.postId]?.length || postData?.commentsCount || "0"
        }
        onPress={() => {
          onPressComment?.();
        }}
        skipLogin={skipLogin}
      />
    </VStack>
  );
};

const ContentModal: React.FC<{
  name: string;
  isOpen: boolean;
  content: string;
  logoPath: string;
  onClose: () => void;
  isPostContent: boolean;
}> = ({ isOpen, onClose, logoPath, name, content, isPostContent }) => (
  <Actionsheet isOpen={isOpen} onClose={onClose} flex={1}>
    <ActionsheetBackdrop />
    <ActionsheetContent>
      <ActionsheetDragIndicatorWrapper>
        <ActionsheetDragIndicator />
      </ActionsheetDragIndicatorWrapper>
      <HStack my={17} gap={9} alignItems="center" alignSelf="flex-start">
        <UserProfile logoPath={logoPath} name={name} variant="black" />
      </HStack>
      {isPostContent ? (
        <ContentRenderer content={content} theme="light" />
      ) : (
        <Text variant="semiBoldText12Black">{content}</Text>
      )}
    </ActionsheetContent>
  </Actionsheet>
);

// Custom hooks
const usePostData = (postData: PostData) => {
  const images = useMemo(() => {
    const raw = postData?.pollsData?.imageUrlsStr ?? postData?.imageUrl ?? "";
    return raw.split(",").filter(Boolean) as string[];
  }, [postData]);

  const logoPath = useMemo(
    () =>
      postData?.postUserId && postData?.postUserId !== 0 && !postData?.pollId
        ? postData?.postUserProfilePicPath
        : postData?.pollId
        ? postData?.pollsData?.profileImagePath
        : postData?.postLeagueLogoFilePath,
    [postData]
  );

  const name = useMemo(() => {
    if (
      postData?.postUserId &&
      postData?.postUserId !== 0 &&
      !postData?.pollId
    ) {
      return postData?.postUserName || "Unknown User";
    } else if (postData?.postUserId === 0 && postData?.postLeagueName !== "") {
      return postData?.postLeagueName || "Unknown League";
    } else {
      return postData?.pollsData?.createdUserName || "Unknown User";
    }
  }, [postData]);

  return { images, logoPath, name };
};

export const PostPollDetailsScreen = ({
  route,
  navigation,
}: {
  route: RouteProp<AppStackParamList, "PostPollDetailsScreen">;
  navigation: NavigationProp<AppStackParamList, "PostPollDetailsScreen">;
}) => {
  const { selectedIndex, postData, onPressComment, onSuccess } = route.params;

  const skipLogin = useSelector(getSkipLogin);
  const loggedInUserDetails = useSelector(getUserLoginDetails);
  const comments = useSelector((state: ReducerState) => state.home.comments);

  const toast = useToast();

  // State
  const [currentIndex, setCurrentIndex] = useState(0);
  const [showActionsheet, setShowActionsheet] = useState(false);
  const [localPostData, setLocalPostData] = useState<PostData>(postData);
  const [showDeleteConfirmationModal, setShowDeleteConfirmationModal] =
    useState(false);
  const [showBlockUserConfirmationModal, setShowBlockUserConfirmationModal] =
    useState(false);
  const [showReportUserConfirmationModal, setShowReportUserConfirmationModal] =
    useState(false);

  const moreActionSheetRef = useRef<ActionSheetComponentRefProps>();

  // Sync local state with prop changes
  useEffect(() => {
    setLocalPostData(postData);
  }, [postData]);

  const handleMore = useCallback(() => {
    if (!loggedInUserDetails) dispatch(setSessionExpired(true));
    else return moreActionSheetRef.current?.open();
  }, []);

  useEffect(() => {
    navigation.setOptions({
      onPressMore: handleMore,
    });
  }, [navigation]);

  // Handle post data updates
  const handlePostDataUpdate = (updatedData: PostData) => {
    setLocalPostData(updatedData);
  };

  // Custom hook for post data processing
  const { images, logoPath, name } = usePostData(localPostData);

  const handleReadMorePress = () => setShowActionsheet(true);

  const handleModalClose = () => setShowActionsheet(false);

  // Calculate if content would exceed 5 lines (approximately 112px height)
  // Assuming each line is roughly 22-24px, 5 lines would be around 110-120px
  const shouldShowReadMore = useMemo(() => {
    const content =
      localPostData?.content || localPostData?.pollsData?.pollDesc || "";
    if (!content) return false;

    // Remove HTML tags to get plain text for better line estimation
    const plainText = content.replace(/<[^>]*>/g, "");

    // Estimate lines based on character count and average characters per line
    // Assuming roughly 40-50 characters per line on mobile
    const estimatedLines = Math.ceil(plainText.length / 45);

    return estimatedLines > 5;
  }, [localPostData?.content]);

  const isPostContent = localPostData?.pollId === 0;
  const isPollContent = localPostData?.pollId !== 0;

  const fetchData = async () => {
    const response = await unwrapResult(
      await dispatch(
        pollDetailsHandlerThunk({ pollIds: [localPostData?.pollId] })
      )
    );

    setLocalPostData((prev) => ({ ...prev, ...response?.[0] }));
  };

  const editPostOrPollHandler = async () => {
    if (isPostContent)
      navigation.navigate("ManagePostScreen", {
        mode: "Edit",
        onSuccess,
        onSuccessCallBack: (data) => {
          setLocalPostData((prev) => ({ ...prev, ...data }));
          console.log({ data, localPostData });
        },
        postId: postData?.postId,
      });
    else
      navigation.navigate("ManagePollScreen", {
        mode: "Edit",
        onSuccess,
        onSuccessCallBack: async () => {
          await fetchData();
        },
        pollId: postData?.pollId,
      });
  };

  const actionsItems = useMemo(() => {
    const type = postData?.pollId !== 0 ? "Poll" : "Post";
    return loggedInUserDetails?.userId === postData?.postUserId
      ? [
          { title: `Edit ${type}`, action: editPostOrPollHandler },
          {
            title: `Delete ${type}`,
            action: () => {
              //   setOpenPopover(false);
              setShowDeleteConfirmationModal(true);
            },
          },
        ]
      : [
          {
            title: `Block User`,
            action: () => {
              //   setOpenPopover(false);
              setShowBlockUserConfirmationModal(true);
            },
          },
          {
            title: `Report Post`,
            action: () => {
              //   setOpenPopover(false);
              setShowReportUserConfirmationModal(true);
            },
          },
        ];
  }, [isPostContent, postData]);

  const closeDeleteConfirmationModal = useCallback(() => {
    setShowDeleteConfirmationModal(false);
  }, []);

  const closeBlockUserConfirmationModal = useCallback(() => {
    setShowBlockUserConfirmationModal(false);
  }, []);

  const closeReportUserConfirmationModal = useCallback(() => {
    setShowReportUserConfirmationModal(false);
  }, []);

  const deletePostOrPollHandler = useCallback(async () => {
    if (isPostContent) {
      const response = await unwrapResult(
        await dispatch(deletePostThunk({ postId: postData?.postId }))
      );
      if (response?.responseState) {
        ShowToast({
          title: "Post deleted Successfully",
          toast,
          variant: "Success",
        });
      } else {
        ShowToast({
          title: response?.errorMessage,
          toast,
          variant: "Error",
        });
      }
    } else {
      const response = await unwrapResult(
        await dispatch(deletePollThunk({ pollId: postData?.pollId }))
      );
      if (response?.responseState) {
        ShowToast({
          title: "Poll deleted Successfully",
          toast,
          variant: "Success",
        });
      } else {
        ShowToast({
          title: response?.errorMessage,
          toast,
          variant: "Error",
        });
      }
    }
    closeDeleteConfirmationModal();
    onSuccess?.();
    navigation.goBack();
  }, [postData]);

  const blockUserHandler = useCallback(async () => {
    const response = await unwrapResult(
      await dispatch(
        blockUnblockUserThunk({ action: "BLOCK", userId: postData?.postUserId })
      )
    );
    if (response?.responseState) {
      ShowToast({
        title: response?.data,
        toast,
        variant: "Success",
      });
    } else {
      ShowToast({
        title: response?.errorMessage,
        toast,
        variant: "Error",
      });
    }

    closeBlockUserConfirmationModal();
  }, [postData]);

  const onPressHashTag = (hashTag: string) => {
    navigation.navigate("HashTagPostsScreen", { hashTag });
  };

  const reportPostHandler = useCallback(async () => {
    const response = await unwrapResult(
      await dispatch(reportPostThunk({ postId: postData?.postId }))
    );

    if (response?.responseState) {
      ShowToast({
        title: response?.data,
        toast,
        variant: "Success",
      });
    } else {
      ShowToast({
        title: response?.errorMessage,
        toast,
        variant: "Error",
      });
    }

    closeReportUserConfirmationModal();
  }, [postData]);

  return (
    <ScrollView
      flex={1}
      bg={newDesignColors.black}
      contentContainerStyle={{ flexGrow: 1 }}
      //   keyboardShouldPersistTaps="handled"
    >
      <VStack flex={1}>
        {/* Poll Title */}
        {isPollContent && (
          <Text
            mx={24}
            mt={91}
            mb={49}
            variant="semiBoldText27White"
            textAlign="center"
          >
            {localPostData?.pollsData?.title}
          </Text>
        )}

        {images?.length > 0 && (
          <ImageCarousel
            images={images}
            currentIndex={currentIndex}
            onIndexChange={setCurrentIndex}
            //   onImagePress={handleImagePress}
            style={{ marginTop: isPollContent ? 0 : 91 }}
          />
        )}

        {/* Spacer to push content to bottom */}
        <Box flex={1} />

        {isPostContent && (
          <HStack
            mx={12}
            mt={20}
            mb={8}
            gap={20}
            alignItems="flex-start"
            justifyContent="space-between"
          >
            <VStack gap={17} flexWrap="wrap" flex={1}>
              <UserProfile
                logoPath={logoPath || ""}
                name={name}
                variant="white"
              />
              <ContentRenderer
                content={localPostData?.content ?? ""}
                theme="dark"
                maxHeight={112}
                showReadMore={shouldShowReadMore}
                hashTags={localPostData?.hashTags}
                onPressHashTag={(item: any) =>
                  !localPostData?.disableOnClickHashTag && onPressHashTag(item)
                }
                onReadMorePress={handleReadMorePress}
              />
            </VStack>
            <ActionBar
              postData={localPostData}
              skipLogin={skipLogin}
              onPressComment={onPressComment}
              onPostDataUpdate={handlePostDataUpdate}
              comments={comments}
            />
          </HStack>
        )}

        {/* Poll Component */}
        {isPollContent && (
          <VStack gap={17}>
            <PollComponent
              data={localPostData}
              logoPath={logoPath || ""}
              name={name}
            />

            <Text mx={10} numberOfLines={5} variant="semiBoldText12White">
              {localPostData?.pollsData?.pollDesc}
            </Text>

            {shouldShowReadMore && <ReadMore onPress={handleReadMorePress} />}
          </VStack>
        )}
      </VStack>

      <ContentModal
        isOpen={showActionsheet}
        onClose={handleModalClose}
        logoPath={logoPath || ""}
        name={name}
        isPostContent={isPostContent}
        content={
          isPollContent
            ? localPostData?.pollsData?.pollDesc ?? ""
            : localPostData?.content ?? ""
        }
      />

      <ActionSheetComponent
        ref={moreActionSheetRef}
        actionSheetItems={actionsItems}
      />

      <DeleteModal
        showModal={showDeleteConfirmationModal}
        description={`${t("DELETE_CONFIRMATION")} ${
          postData?.pollId !== 0 ? t("POLL") : t("POST")
        }`}
        onClose={closeDeleteConfirmationModal}
        onClickCancel={closeDeleteConfirmationModal}
        onClickOk={deletePostOrPollHandler}
      />
      <ConfirmationModal
        showModal={showBlockUserConfirmationModal}
        description={t("BLOCK_USER_CONFIRMATION")}
        onClickCancel={closeBlockUserConfirmationModal}
        onClose={closeBlockUserConfirmationModal}
        onClickOk={blockUserHandler}
        rightButtonTitle={t("BLOCK")}
      />
      <ConfirmationModal
        showModal={showReportUserConfirmationModal}
        description={t("REPORT_POST_CONFIRMATION")}
        onClickCancel={closeReportUserConfirmationModal}
        onClose={closeReportUserConfirmationModal}
        onClickOk={reportPostHandler}
        rightButtonTitle={t("REPORT")}
      />
    </ScrollView>
  );
};
