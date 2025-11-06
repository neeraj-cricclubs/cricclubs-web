import {
  HStack,
  Image,
  Pressable,
  ScrollView,
  Text,
  View,
  VStack,
} from "@gluestack-ui/themed";
import { NavigationProp, useNavigation } from "@react-navigation/native";
import { decode } from "html-entities";
import { t } from "i18next";
import React, { useCallback, useEffect, useRef, useState } from "react";
import { Platform } from "react-native";
import { useSelector } from "react-redux";
import {
  finalizePlayingXIThunk,
  getAvailabilityStatusThunk,
  updatePlayerAvailableStatusThunk,
} from "../../api/thunks/mySchedulesThunk";
import { AvailablityModal } from "../../components/AvailablityModal";
import { Avatar } from "../../components/Avatar";
import { BgLoader } from "../../components/BgLoader";
import { CancelButton } from "../../components/CancelButton";
import { ConditionalRender } from "../../components/ConditionalRender";
import CustomButton from "../../components/CustomButton";
import { Dropdown } from "../../components/Dropdown";
import LoaderComponent from "../../components/LoaderComponent";
import { ModalRefProps } from "../../interfaces/commonInterfaces";
import { AppStackParamList } from "../../routes/AppStack";
import {
  getAvailabilityStatusData,
  getSelectedScheduleData,
} from "../../store/selector";
import { FixturePlayer } from "../../store/slices/mySchedulesSlice";
import { dispatch } from "../../store/store";
import { newDesignColors } from "../../styles/colors";
import { DEFAULT_PROFILE } from "../../utils/constants";
import {
  availablityColorObj,
  availablityDataObj,
  availablityImagesObj,
} from "./TeamMembersAvailabiltyScreen.helpers";

let FastImage: any;
if (Platform.OS !== "web") {
  FastImage = require("react-native-fast-image").default;
}

export const TeamMembersAvailabiltyScreen = () => {
  const navigation = useNavigation<NavigationProp<AppStackParamList>>();
  const selectedSchedule = useSelector(getSelectedScheduleData);
  const availablityData = useSelector(getAvailabilityStatusData);
  const [modifiedData, setModifiedData] = useState<{
    [key: string]: FixturePlayer[];
  }>();
  const [loading, setLoading] = useState(true);
  const [selectedPlayers, setSelectedPlayers] = useState<number[]>([]);
  const [enableSelection, setEnableSelection] = useState(false);
  const [isTeamFinalized, setIsTeamFinalized] = useState(false);
  const availablityModalRef = useRef<ModalRefProps>();
  const maxPlayers = availablityData?.maximumPlayers ?? 11;
  const selectedPlayerData = useRef<FixturePlayer>();
  const initialRender = useRef(true);
  const [bgLoading, setBgLoading] = useState(false);
  const [availablePlayers, setAvailablePlayers] = useState<number[]>();

  const getDataHandler = async () => {
    if (selectedSchedule) {
      if (initialRender.current) {
        setLoading(true);
      } else {
        setBgLoading(true);
      }

      await dispatch(
        getAvailabilityStatusThunk({
          clubId: selectedSchedule.clubId,
          fixtureId: selectedSchedule.fixtureId,
        })
      );
      initialRender.current = false;
      setLoading(false);
      setBgLoading(false);
    }
  };

  const cancelPlayerSelectionHandler = useCallback(() => {
    setSelectedPlayers([]);
    setEnableSelection(false);
  }, []);

  const finalizePlaying11Handler = useCallback(async () => {
    if (selectedSchedule) {
      setLoading(true);
      await Promise.all([
        await dispatch(
          finalizePlayingXIThunk({
            clubId: selectedSchedule?.clubId,
            fixtureId: selectedSchedule?.fixtureId,
            data: selectedPlayers,
          })
        ),
        await getDataHandler(),
      ]);

      navigation.goBack();
      setLoading(false);
    }
  }, [selectedPlayers, selectedSchedule]);

  const onLongPressOnPlayerHandler = async (
    player: FixturePlayer,
    item: string
  ) => {
    availablityModalRef?.current?.closeModal();
    if (availablityData?.isCaptian && (selectedSchedule?.matchId ?? 0) <= 0) {
      if (selectedPlayers?.length === 0) {
        setEnableSelection(true);
        setSelectedPlayers([player?.playerId]);
        if (selectedSchedule) {
          await dispatch(
            updatePlayerAvailableStatusThunk({
              clubId: selectedSchedule?.clubId,
              fixtureId: selectedSchedule?.fixtureId,
              playerAvailabilityStatus: item,
              playerId: player?.playerId,
            })
          );
          await getDataHandler();
        }
      }
    }
  };

  const onPressPlayerHandler = async (player: FixturePlayer, item: string) => {
    availablityModalRef?.current?.closeModal();
    if (
      enableSelection &&
      (selectedPlayers?.length < maxPlayers ||
        selectedPlayers?.includes(player?.playerId))
    ) {
      if (selectedSchedule) {
        await dispatch(
          updatePlayerAvailableStatusThunk({
            clubId: selectedSchedule?.clubId,
            fixtureId: selectedSchedule?.fixtureId,
            playerAvailabilityStatus: item,
            playerId: player?.playerId,
          })
        );
        await getDataHandler();
      }

      if (item === "A") {
        if (selectedPlayers?.includes(player?.playerId)) {
          setSelectedPlayers(
            selectedPlayers?.filter((id) => id !== player?.playerId)
          );
        } else {
          setSelectedPlayers([...selectedPlayers, player?.playerId]);
        }
      } else {
        if (selectedPlayers?.includes(player?.playerId)) {
          setSelectedPlayers(
            selectedPlayers?.filter((id) => id !== player?.playerId)
          );
        }
      }
    }
  };

  useEffect(() => {
    const flag = availablityData?.fixturePlayerStatus?.find(
      (item) => item?.playingXI
    );

    // if (flag) {
    //   const data = availablityData?.fixturePlayerStatus?.filter(
    //     (item) => item?.playingXI
    //   );
    //   setModifiedData({ SP: data });
    // } else {
    const groupedByStatusCode = availablityData?.fixturePlayerStatus?.reduce(
      (acc, player) => {
        const status = player.statusCode !== "" ? player.statusCode : "NR"; // Handle empty statusCode
        if (!acc[status]) {
          acc[status] = [];
        }
        acc[status].push({ ...player, key: player?.playerId });
        return acc;
      },
      {} as any
    );
    if (!!flag) {
      const finalizedPlayers = availablityData?.fixturePlayerStatus
        ?.filter((item) => item?.playingXI)
        ?.map((item) => item?.playerId);
      setSelectedPlayers(finalizedPlayers ?? []);
      setEnableSelection(true);
    }

    setModifiedData(groupedByStatusCode);
    // }

    setIsTeamFinalized(!!flag);
    setLoading(false);
  }, [availablityData]);

  useEffect(() => {
    getDataHandler();
  }, []);

  return (
    <ConditionalRender
      condition={loading}
      ifTrue={<LoaderComponent />}
      ifFalse={
        <VStack flex={1}>
          {bgLoading && <BgLoader />}
          <ScrollView
            px={13}
            py={10}
            contentContainerStyle={{ gap: 15, paddingBottom: 15 }}
          >
            {Object.keys(modifiedData ?? {}).map((item) => (
              <View key={item}>
                <Dropdown
                  defaultOpen={true}
                  prefix={
                    <Image
                      source={availablityImagesObj[item]}
                      h={19}
                      w={19}
                      alt=""
                    />
                  }
                  suffix={
                    <HStack>
                      <Text variant="cardText1">{`Count: (`}</Text>
                      <Text
                        variant="cardText1"
                        color={availablityColorObj?.[item]}
                      >
                        {modifiedData?.[item]?.length}
                      </Text>
                      <Text variant="cardText1">{`)`}</Text>
                    </HStack>
                  }
                  title={availablityDataObj?.[item]}
                  render={
                    <View p={10} gap={10}>
                      {modifiedData?.[item as keyof FixturePlayer]?.map(
                        (player) => (
                          <Pressable
                            p={7}
                            flexDirection="row"
                            key={player?.playerId}
                            borderWidth={1}
                            borderRadius={10}
                            borderColor={
                              selectedPlayers?.includes(player?.playerId)
                                ? newDesignColors.primaryColor
                                : newDesignColors.borderColor
                            }
                            opacity={
                              selectedPlayers?.length === maxPlayers &&
                              !selectedPlayers?.includes(player?.playerId)
                                ? 0.5
                                : 1
                            }
                            alignItems="center"
                            gap={10}
                            onLongPress={() => {
                              if (
                                availablityData?.isCaptian &&
                                selectedPlayers?.length < maxPlayers &&
                                (selectedSchedule?.matchId ?? 0) <= 0
                              ) {
                                selectedPlayerData.current = player;
                                availablityModalRef?.current?.openModal();
                              }
                            }}
                            onPress={() => {
                              if (
                                (availablityData?.isCaptian &&
                                  selectedPlayers?.length < maxPlayers &&
                                  enableSelection &&
                                  (selectedSchedule?.matchId ?? 0) <= 0) ||
                                (availablityData?.isCaptian &&
                                  selectedPlayers?.includes(player?.playerId) &&
                                  (selectedSchedule?.matchId ?? 0) <= 0)
                              ) {
                                selectedPlayerData.current = player;
                                availablityModalRef?.current?.openModal();
                              }
                            }}
                          >
                            {/* <FastImage
                              source={{
                                uri: DEFAULT_PROFILE,
                              }}
                              style={{
                                height: 46,
                                width: 46,
                                borderRadius: 46,
                              }}
                            /> */}

                            <Avatar
                              logoFilePath={DEFAULT_PROFILE ?? ""}
                              size={46}
                              title={decode(
                                `${player?.fName} ${player?.lName}`
                              )}
                              fontSize={13}
                            />

                            <VStack flex={1}>
                              <Text variant="mediumText12Black" flex={1}>
                                {decode(`${player?.fName} ${player?.lName}`)}
                              </Text>
                              <HStack alignItems="center">
                                <Text variant="regularText11DotColor">{`Player ID - `}</Text>
                                <Text variant="semiBoldMediumText10Black">{`${player?.playerId}`}</Text>
                              </HStack>
                            </VStack>
                          </Pressable>
                        )
                      )}
                    </View>
                  }
                />
              </View>
            ))}
          </ScrollView>
          {availablityData?.isCaptian &&
            (selectedSchedule?.matchId ?? 0) <= 0 && (
              <VStack px={13} py={10}>
                <Text
                  variant="regularText11DotColor"
                  color={newDesignColors.black}
                >
                  {t("SELECTION_IN_TEAM_AVAILABLIBILTY")}
                </Text>
                <HStack
                  alignItems="center"
                  mt={30}
                  gap={10}
                  justifyContent="flex-end"
                >
                  {selectedPlayers?.length > 0 && (
                    <CancelButton onPress={cancelPlayerSelectionHandler} />
                  )}
                  <CustomButton
                    title={`${isTeamFinalized ? "Edit " : ""}Finalize Players ${
                      selectedPlayers?.length > 0
                        ? `(${selectedPlayers?.length})`
                        : ""
                    }`}
                    pressableStyle={{
                      width: selectedPlayers?.length > 0 ? undefined : "100%",
                      justifyContent: "center",
                      alignItems: "center",
                    }}
                    disabled={selectedPlayers?.length === 0}
                    onPress={finalizePlaying11Handler}
                  />
                </HStack>
              </VStack>
            )}
          <AvailablityModal
            ref={availablityModalRef}
            callBack={(status) => {
              if (
                selectedPlayers?.length === 0 &&
                selectedPlayerData?.current &&
                (selectedSchedule?.matchId ?? 0) <= 0
              ) {
                onLongPressOnPlayerHandler(selectedPlayerData?.current, status);
              } else if (
                selectedPlayerData?.current &&
                (selectedSchedule?.matchId ?? 0) <= 0
              ) {
                onPressPlayerHandler(selectedPlayerData?.current, status);
              }
            }}
          />
        </VStack>
      }
    />
  );
};
