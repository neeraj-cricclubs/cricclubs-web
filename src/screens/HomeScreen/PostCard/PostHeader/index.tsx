import {
  HStack,
  Image,
  Pressable,
  Text,
  useToast,
  VStack,
} from "@gluestack-ui/themed";
import { NavigationProp, useNavigation } from "@react-navigation/native";
import { unwrapResult } from "@reduxjs/toolkit";
import React, { useCallback, useMemo, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { Platform } from "react-native";
import Popover from "react-native-popover-view";
import { useSelector } from "react-redux";
import More from "../../../../../assets/svgs/more.svg";
import { blockUnblockUserThunk } from "../../../../api/thunks/chatThunk";
import {
  deletePollThunk,
  deletePostThunk,
  reportPostThunk,
} from "../../../../api/thunks/HomeThunk";
import { ConfirmationModal } from "../../../../components/ConfirmationModal";
import { DeleteModal } from "../../../../components/DeleteModal";
import { ShowToast } from "../../../../components/ShowToast";
import { AppStackParamList } from "../../../../routes/AppStack";
import { getUserLoginDetails } from "../../../../store/selector";
import { setSelectedLeague } from "../../../../store/slices/leaguesSlice";
import { setSessionExpired } from "../../../../store/slices/LoginSlice";
import { setSelectedPlayerId } from "../../../../store/slices/userProfileSlice";
import { dispatch } from "../../../../store/store";
import { newDesignColors } from "../../../../styles/colors";
import { getProfileImageUrl } from "../../../../utils/common";
import { PostHeaderProps } from "./PostHeader.interface";

let FastImage: any;
if (Platform.OS !== "web") {
  FastImage = require("react-native-fast-image").default;
}

export const PostHeader = ({ postData, onSuccess }: PostHeaderProps) => {
  const navigation = useNavigation<NavigationProp<AppStackParamList>>();
  const toast = useToast();
  const popoverRef = useRef<any>();
  const loggedInUserDetails = useSelector(getUserLoginDetails);

  const { t } = useTranslation();

  const [openPopover, setOpenPopover] = useState(false);

  const isPost = postData?.pollId === 0;

  const name = useMemo(() => {
    if (
      postData?.postUserId &&
      postData?.postUserId !== 0 &&
      !postData?.pollId
    ) {
      return postData?.postUserName;
    } else if (postData?.postUserId === 0 && postData?.postLeagueName !== "") {
      return postData?.postLeagueName;
    } else {
      return postData?.pollsData?.createdUserName;
    }
  }, [postData]);

  const [showDeleteConfirmationModal, setShowDeleteConfirmationModal] =
    useState(false);

  const [showBlockUserConfirmationModal, setShowBlockUserConfirmationModal] =
    useState(false);
  const [showReportUserConfirmationModal, setShowReportUserConfirmationModal] =
    useState(false);

  const logoPath = useMemo(
    () =>
      postData?.pollId
        ? postData?.pollsData?.profileImagePath
        : postData?.postLeagueLogoFilePath,
    [postData]
  );

  const editPostOrPollHandler = async () => {
    setOpenPopover(false);
    if (isPost)
      navigation.navigate("ManagePostScreen", {
        mode: "Edit",
        onSuccess,
        postId: postData?.postId,
      });
    else
      navigation.navigate("ManagePollScreen", {
        mode: "Edit",
        onSuccess,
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
              setOpenPopover(false);
              setShowDeleteConfirmationModal(true);
            },
          },
        ]
      : [
          {
            title: `Block User`,
            action: () => {
              setOpenPopover(false);
              setShowBlockUserConfirmationModal(true);
            },
          },
          {
            title: `Report Post`,
            action: () => {
              setOpenPopover(false);
              setShowReportUserConfirmationModal(true);
            },
          },
        ];
  }, [isPost, postData]);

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
    if (isPost) {
      await dispatch(deletePostThunk({ postId: postData?.postId }));
    } else {
      await dispatch(deletePollThunk({ pollId: postData?.pollId }));
    }
    closeDeleteConfirmationModal();
    onSuccess?.();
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
    <HStack
      bg={newDesignColors.white}
      alignItems="center"
      p={13}
      justifyContent="space-between"
      position="relative"
    >
      <HStack alignItems="center" gap={10}>
        {Platform.OS === "web" ? (
          <Image
            source={{
              uri: getProfileImageUrl(logoPath),
            }}
            style={{ height: 35, width: 35, borderRadius: 35 }}
          />
        ) : (
          <FastImage
            source={{
              uri: getProfileImageUrl(logoPath),
            }}
            style={{ height: 35, width: 35, borderRadius: 35 }}
          />
        )}

        <VStack>
          <Pressable
            onPress={() => {
              if (postData?.postUserId && postData?.postUserId !== 0) {
                dispatch(setSelectedPlayerId(postData?.postUserId));
                navigation.navigate("UserProfileTabs");
              } else if (postData?.postUserId === 0 && postData?.postLeagueId) {
                dispatch(
                  setSelectedLeague({
                    clubId: postData.postLeagueId,
                    clubName: postData.postLeagueName,
                    logo_file_path: postData.postLeagueLogoFilePath || "",
                    location: "",
                    status: "",
                    role: "",
                    isAcademy: 0,
                    allowPlayerCustomId: 0,
                    sport: "",
                  })
                );
                navigation.navigate("LeagueTabs");
              }
            }}
          >
            <Text variant="semiBoldText12Black">{name}</Text>
          </Pressable>

          <Text variant="semiBoldText10DotColor">
            {postData?.timeDifference}
          </Text>
        </VStack>
      </HStack>

      <Pressable
        ref={popoverRef}
        onPress={() => {
          if (!loggedInUserDetails) dispatch(setSessionExpired(true));
          else setOpenPopover(true);
        }}
      >
        <More />
      </Pressable>

      <Popover
        isVisible={openPopover}
        from={popoverRef}
        onRequestClose={() => setOpenPopover(false)}
      >
        {actionsItems?.map((item, index) => (
          <Pressable
            p={10}
            w={200}
            borderBottomWidth={index !== actionsItems?.length - 1 ? 1 : 0}
            borderColor={newDesignColors.borderColor}
            onPress={item?.action}
          >
            <Text variant="semiBoldText12Black">{item?.title}</Text>
          </Pressable>
        ))}
      </Popover>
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
    </HStack>
  );
};
