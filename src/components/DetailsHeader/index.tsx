import {
  HStack,
  Image,
  Pressable,
  Text,
  View,
  VStack,
} from "@gluestack-ui/themed";
import { t } from "i18next";
import React, { useCallback, useEffect, useRef, useState } from "react";
import { useSelector } from "react-redux";
import EditProfileIcon from "../../../assets/svgs/edit_profile_icon";
import {
  getSeriesDetailsThunk,
  saveSeriesLogoThunk,
} from "../../api/thunks/leagueSeriesThunk";
import {
  followUnfollowThunk,
  getleaguesDetailsThunk,
  saveClubsLogoThunk,
} from "../../api/thunks/leaguesThunk";
import {
  getTeamThunk,
  saveTeamsLogoThunk,
} from "../../api/thunks/leagueTeamsThunk";
import {
  getUserDetailsThunk,
  saveUserLogoThunk,
} from "../../api/thunks/userProfileThunk";
import { ModalRefProps } from "../../interfaces/commonInterfaces";
import {
  getLeagueSocialData,
  getSelectedLeague,
  getSkipLogin,
  getUserDetails,
  getUserLoginDetails,
} from "../../store/selector";
import { updateFollowCount } from "../../store/slices/leaguesSlice";
import {
  setProfileImage,
  setSessionExpired,
} from "../../store/slices/LoginSlice";
import { dispatch } from "../../store/store";
import { newDesignColors } from "../../styles/colors";
import { getNameLetters, getProfileImageUrl, width } from "../../utils/common";
import { DEFAULT_LEAGUE_IMAGE, RESOURCE_URL } from "../../utils/constants";
import { CarouselModal } from "../CarouselModal";
import { ConditionalRender } from "../ConditionalRender";
import { GalleryActionSheet } from "../GalleryActionSheet";
import { HtmlEntitiesText } from "../HtmlEntitiesText";
import { SubmitButton } from "../SubmitButton";
import {
  DetailsHeaderProps,
  EditIconProps,
  UploadType,
} from "./DetailsHeader.interfaces";

export const EditIcon = ({
  onPress,
  style,
  height = 31,
  width = 31,
}: EditIconProps) => {
  return (
    <Pressable {...{ onPress, style }}>
      <EditProfileIcon />
    </Pressable>
  );
};

export const DetailsHeader = ({
  title,
  type,
  backGroundImagePath,
  logoFilePath,
  render,
  renderEditFlag,
  seriesId,
  teamId,
  playerId,
  userId,
  getLoading,
  renderNextToFollowButton,
}: DetailsHeaderProps) => {
  const leagueSocialData = useSelector(getLeagueSocialData);
  const selectedLeague = useSelector(getSelectedLeague);
  const loginDetails = useSelector(getUserLoginDetails);
  const carouselModalRef = useRef<ModalRefProps>();
  const skipLogin = useSelector(getSkipLogin);
  const userDetails = useSelector(getUserDetails);

  const [fullImageData, setFullImageData] = useState({
    id: "1",
    imagePath: "",
  });

  const galleryActionSheetRef = useRef<ModalRefProps>(null);
  const uploadType = useRef<UploadType>();

  const onPressFollowHandler = useCallback(async () => {
    if (leagueSocialData && selectedLeague && loginDetails) {
      dispatch(updateFollowCount({}));
      dispatch(
        followUnfollowThunk({
          action: leagueSocialData?.following === 1 ? "UNFOLLOWED" : "FOLLOWED",
          pageIdToFollow: leagueSocialData?.pageId,
        })
      );
    } else {
      dispatch(setSessionExpired(true));
    }
  }, [leagueSocialData, selectedLeague, loginDetails]);

  const galleryActionSheetLaunchHandler = useCallback(() => {
    galleryActionSheetRef.current?.openModal();
  }, []);

  const uploadImageHandler = async (images: string[]) => {
    if (type === "player" && uploadType.current && images?.length > 0) {
      getLoading?.(true);

      if (type === "player") {
        getLoading?.(true);
        await Promise.all([
          await dispatch(
            saveUserLogoThunk({
              data: images?.[0],
              type: uploadType.current,
            })
          ),
          await dispatch(getUserDetailsThunk({ playerId, userId })),
        ]);
      }

      getLoading?.(false);

      return;
    }

    if (selectedLeague && uploadType.current && images?.length > 0) {
      getLoading?.(true);
      if (type === "league") {
        await Promise.all([
          await dispatch(
            saveClubsLogoThunk({
              clubId: selectedLeague?.clubId,
              data: images?.[0],
              type: uploadType.current,
            })
          ),
          await dispatch(
            getleaguesDetailsThunk({ clubId: selectedLeague?.clubId })
          ),
        ]);
      }
      if (type === "series" && seriesId) {
        getLoading?.(true);
        await Promise.all([
          await dispatch(
            saveSeriesLogoThunk({
              clubId: selectedLeague?.clubId,
              data: images?.[0],
              type: uploadType.current,
              seriesId,
            })
          ),
          await dispatch(
            getSeriesDetailsThunk({ clubId: selectedLeague?.clubId, seriesId })
          ),
        ]);
      }
      if (type === "team" && seriesId && teamId) {
        getLoading?.(true);
        await Promise.all([
          await dispatch(
            saveTeamsLogoThunk({
              clubId: selectedLeague?.clubId,
              data: images?.[0],
              type: uploadType.current,
              seriesId,
              teamId,
            })
          ),
          await dispatch(
            getTeamThunk({ clubId: selectedLeague?.clubId, seriesId, teamId })
          ),
        ]);
      }
      // if (type === "player") {
      //   console.log("object");
      //   getLoading?.(true);
      //   await Promise.all([
      //     await dispatch(
      //       saveUserLogoThunk({
      //         data: images?.[0],
      //         type: uploadType.current,
      //       })
      //     ),
      //     await dispatch(getUserDetailsThunk({ playerId, userId })),
      //   ]);
      // }
      getLoading?.(false);
    }
  };

  useEffect(() => {
    if (userDetails?.userId === loginDetails?.userId)
      dispatch(setProfileImage(userDetails?.profileImagePath));
  }, [userDetails, loginDetails]);

  return (
    <>
      {/* {loading && <BgLoader />} */}
      <VStack bg={newDesignColors.backgroundColor}>
        <Pressable
          onPress={() => {
            carouselModalRef.current?.openModal();
            setFullImageData((prev) => ({
              ...prev,
              imagePath: backGroundImagePath ?? "",
            }));
          }}
          marginTop={-68}
          w={width}
          justifyContent="center"
          alignItems="center"
        >
          <View
            h={220}
            w={width / 2}
            borderRadius={110}
            alignSelf="center"
            bg={newDesignColors.backgroundColor}
            transform={[{ scaleX: 2.5 }]}
            overflow="hidden"
          >
            <Image
              source={{
                uri: backGroundImagePath
                  ? `${RESOURCE_URL}${backGroundImagePath}`
                  : DEFAULT_LEAGUE_IMAGE,
              }}
              alt=""
              w={"100%"}
              h={"100%"}
              marginTop={68}
              resizeMode="stretch"
              position="absolute"
              transform={[{ scaleX: 0.8 }]}
              overflow="hidden"
            />
          </View>
        </Pressable>
        {renderEditFlag && !skipLogin && (
          <EditIcon
            style={{ position: "absolute", top: 13, right: 13 }}
            onPress={() => {
              galleryActionSheetLaunchHandler();
              uploadType.current = "backGround";
            }}
          />
        )}
        <HStack
          px={13}
          gap={15}
          alignItems="center"
          justifyContent={type === "player" ? "center" : "space-between"}
          marginTop={type === "player" ? -45 : -65}
        >
          <View
            position="relative"
            bg={newDesignColors.white}
            borderRadius={78}
          >
            <Pressable
              marginLeft={-5}
              justifyContent="center"
              alignItems="center"
              borderWidth={2}
              borderRadius={78}
              borderColor={newDesignColors.white}
              bg={newDesignColors.primaryColor50Opacity}
              onPress={() => {
                carouselModalRef.current?.openModal();
                setFullImageData((prev) => ({
                  ...prev,
                  imagePath: logoFilePath ?? "",
                }));
              }}
            >
              <ConditionalRender
                condition={!!logoFilePath}
                ifTrue={
                  <Image
                    source={{
                      uri: getProfileImageUrl(logoFilePath ?? ""),
                    }}
                    w={76}
                    h={76}
                    borderRadius={78}
                    alt=""
                    resizeMode="contain"
                    bg="$white"
                  />
                }
                ifFalse={
                  <View
                    w={76}
                    h={76}
                    borderRadius={78}
                    justifyContent="center"
                    alignItems="center"
                  >
                    <Text
                      variant="textSemiBold13HeaderBackGroundColor"
                      fontSize={20}
                    >
                      {getNameLetters(title ?? "")}
                    </Text>
                  </View>
                }
              />
            </Pressable>
            {renderEditFlag && !skipLogin && (
              <EditIcon
                style={{ position: "absolute", bottom: 0, right: 0 }}
                height={24}
                width={24}
                onPress={() => {
                  galleryActionSheetLaunchHandler();
                  uploadType.current = "logo";
                }}
              />
            )}
          </View>
        </HStack>
        <HStack px={13} pt={5}>
          {type !== "player" && (
            <VStack flex={1}>
              <HStack justifyContent="space-between">
                <HtmlEntitiesText
                  text={title ?? ""}
                  variant="textSmallSemiBold"
                  style={{
                    paddingTop: 5,
                    width:
                      type === "league" && leagueSocialData ? "80%" : "100%",
                  }}
                />
                <HStack
                  alignItems="center"
                  gap={10}
                  position="absolute"
                  right={0}
                >
                  {type === "league" && leagueSocialData && (
                    <SubmitButton
                      title={
                        leagueSocialData?.following === 1
                          ? t("FOLLOWING")
                          : t("FOLLOW")
                      }
                      onPress={onPressFollowHandler}
                      pressableStyle={{
                        backgroundColor:
                          leagueSocialData?.following === 1
                            ? newDesignColors.backgroundColor
                            : newDesignColors?.primaryColor,
                        paddingHorizontal: 10,
                        paddingVertical: 7,
                      }}
                      textStyle={{
                        color:
                          leagueSocialData?.following === 1
                            ? newDesignColors.black
                            : newDesignColors?.white,
                        fontSize: 11,
                      }}
                    />
                  )}
                  {renderNextToFollowButton}
                </HStack>
              </HStack>
              <HStack alignItems="center" justifyContent="space-between" pt={5}>
                {render}
              </HStack>
            </VStack>
          )}
        </HStack>
        <GalleryActionSheet
          ref={galleryActionSheetRef}
          getImages={uploadImageHandler}
          includeBase64Prefix={true}
        />
        <CarouselModal
          ref={carouselModalRef}
          data={[fullImageData]}
          showCarouselDots={false}
        />
      </VStack>
    </>
  );
};
