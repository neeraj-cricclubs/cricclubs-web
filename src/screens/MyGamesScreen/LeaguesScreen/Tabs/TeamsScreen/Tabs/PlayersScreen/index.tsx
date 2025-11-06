import {
  FlatList,
  HStack,
  Image,
  Pressable,
  Text,
  View,
  VStack,
} from "@gluestack-ui/themed";
import {
  useFocusEffect,
  useIsFocused,
  useNavigation,
} from "@react-navigation/native";
import { unwrapResult } from "@reduxjs/toolkit";
import React, {
  forwardRef,
  useCallback,
  useImperativeHandle,
  useRef,
  useState,
} from "react";
import { useTranslation } from "react-i18next";
import { InteractionManager } from "react-native";
import { useSelector } from "react-redux";
import {
  deletePlayerFromTeamThunk,
  getTeamPlayersThunk,
} from "../../../../../../../api/thunks/leagueTeamsThunk";
import {
  ActionSheetComponent,
  ActionSheetComponentRefProps,
} from "../../../../../../../components/ActionSheetComponent";
import { EmptyDataComponent } from "../../../../../../../components/EmptyDataComponent";
import LoaderComponent from "../../../../../../../components/LoaderComponent";
import ModalComponent from "../../../../../../../components/ModalComponent";
import { SelectPlayerCardComponent } from "../../../../../../../components/SelectPlayerCardComponent";
import { TeamPlayer } from "../../../../../../../interfaces/LeagueTeamsInterface";
import {
  getCanAddPlayer,
  getCanRemovePlayer,
  getSelectedClubId,
  getSelectedLeague,
  getSelectedTeam,
  getSelectedTeamDetails,
  getSkipLogin,
  getTeamPlayersList,
} from "../../../../../../../store/selector";
import {
  setError,
  setIsErrorModalOpen,
} from "../../../../../../../store/slices/errorSlice";
import { setSelectedPlayerId } from "../../../../../../../store/slices/userProfileSlice";
import { dispatch } from "../../../../../../../store/store";
import { newDesignColors } from "../../../../../../../styles/colors";
import { SubmitButton } from "../../../../../../../components/SubmitButton";

export const PlayersScreen = forwardRef(
  ({ seriesId }: { seriesId: number }, ref) => {
    const { t } = useTranslation();

    const navigation = useNavigation();

    const skipLogin = useSelector(getSkipLogin);
    const selectedTeam = useSelector(getSelectedTeam);
    const selectedLeague = useSelector(getSelectedLeague);
    const selectedClubId = useSelector(getSelectedClubId);
    const teamPlayersList = useSelector(getTeamPlayersList);
    const teamDetails = useSelector(getSelectedTeamDetails);

    const isFocused = useIsFocused();
    const initialRender = useRef(true);

    const canAddPlayer = useSelector(getCanAddPlayer);

    const canRemovePlayer = useSelector(getCanRemovePlayer);

    const [isLoading, setIsLoading] = useState(!teamPlayersList);
    const [showRemovePlayerModal, setShowRemovePlayerModal] = useState(false);
    const actionSheetRef = useRef<ActionSheetComponentRefProps>(null);
    const [playerName, setPlayerName] = useState("");

    const [showMaxPlayersModal, setShowMaxPlayersModal] = useState(false);

    const selectedPlayerRef = useRef<TeamPlayer | null>();

    const actionSheetItems = [
      {
        title: t("PLAYER_DETAILS"),
        action: () => {
          dispatch(setSelectedPlayerId(selectedPlayerRef.current?.playerID));
          navigation.navigate("UserProfileTabs");
        },
        imageSource: "",
      },
      ...(canRemovePlayer
        ? [
            {
              title: t("REMOVE_FROM_TEAM"),
              action: () => {
                setShowRemovePlayerModal(true);
              },
              imageSource: "",
            },
          ]
        : []),
      { title: t("CANCEL"), action: () => {}, imageSource: "" },
    ];

    const getData = async () => {
      initialRender.current && !teamPlayersList && setIsLoading(true);

      await dispatch(
        getTeamPlayersThunk({
          clubId: !!selectedClubId
            ? Number(selectedClubId)
            : Number(selectedLeague?.clubId),
          teamId: Number(selectedTeam),
        })
      );
      initialRender.current = false;
      setIsLoading(false);
    };

    useFocusEffect(
      useCallback(() => {
        if (isFocused) {
          getData();
        }
      }, [isFocused])
    );

    const renderItem = useCallback(
      ({ item, index }: { item: TeamPlayer; index: number }) => (
        <SelectPlayerCardComponent
          key={index}
          name={`${item?.firstName.trim()} ${item?.lastName.trim()}`}
          playerId={item?.playerID}
          playerType={item?.playingRole}
          jerseyNumber={item?.jerseyNumber ?? ""}
          playerProfile={item?.profilepic_file_path}
          isPlayerSelected={false}
          onSelect={() => {
            setPlayerName(`${item?.firstName} ${item?.lastName}`);
            selectedPlayerRef.current = item;
            InteractionManager.runAfterInteractions(() => {
              setTimeout(() => {
                actionSheetRef.current?.open();
              }, 0);
            });
          }}
        />
      ),
      [selectedPlayerRef.current]
    );

    const onClickOk = useCallback(async () => {
      setShowRemovePlayerModal(false);
      setIsLoading(true);

      const res = unwrapResult(
        await dispatch(
          deletePlayerFromTeamThunk({
            clubId: Number(selectedLeague?.clubId),
            teamId: Number(selectedTeam),
            data: [Number(selectedPlayerRef.current?.playerID)],
          })
        )
      );

      if (res?.responseState) {
        await getData();
      } else {
        dispatch(setError(res?.errorMessage));
        dispatch(setIsErrorModalOpen(true));
      }

      setIsLoading(false);
    }, [selectedLeague]);

    useImperativeHandle(
      ref,
      () => {
        return {
          onRefresh: getData,
        };
      },
      []
    );

    return (
      // <ConditionalRender
      //   condition={isFocused}
      //   ifTrue={
      isLoading ? (
        <View h={200}>
          <LoaderComponent />
        </View>
      ) : (
        <VStack flex={1}>
          {!!canAddPlayer && !skipLogin && (
            <SubmitButton
              title={t("ADD_NEW_PLAYER")}
              onPress={() => {
                if (
                  teamDetails?.maxPlayersPerRoaster === teamPlayersList?.length
                ) {
                  setShowMaxPlayersModal(true);
                } else {
                  navigation.navigate("CreateTeamPlayers", { seriesId });
                }
              }}
              prefix={
                <Image
                  source={require("../../../../../../../../assets/icons/add-circle.png")}
                  tintColor={newDesignColors.primaryColor}
                  height={11}
                  width={11}
                  alt=""
                />
              }
              type="link"
              pressableStyle={{
                alignSelf: "flex-end",
                marginVertical: 5,
                marginBottom: 10,
                marginHorizontal: 13,
              }}
            />
          )}

          <FlatList
            px={13}
            data={teamPlayersList}
            renderItem={renderItem}
            ListEmptyComponent={() => (
              <EmptyDataComponent title={t("TEAM_PLAYERS_EMPTY")} hideImage />
            )}
            contentContainerStyle={{ flexGrow: 1 }}
          />

          <ActionSheetComponent
            ref={actionSheetRef}
            actionSheetItems={actionSheetItems}
            title={playerName}
          />

          {showMaxPlayersModal && (
            <ModalComponent
              rightButtonTitle={t("OK")}
              showModal={showMaxPlayersModal}
              onClose={() => {
                setShowMaxPlayersModal(false);
              }}
              onClickOk={() => {
                setShowMaxPlayersModal(false);
              }}
              onClickCancel={() => {
                setShowMaxPlayersModal(false);
              }}
              headerTitle={t("MAX_PLAYERS_PER_ROASTER")}
            >
              <Text variant="mediumText15DotColor">
                {t("YOU_HAVE_ALREADY_SELECTED_MAXIMUM_PLAYERS")}
              </Text>
            </ModalComponent>
          )}

          {showRemovePlayerModal && (
            <ModalComponent
              rightButtonTitle={t("OK")}
              showModal={showRemovePlayerModal}
              onClose={() => {
                setShowRemovePlayerModal(false);
              }}
              onClickOk={onClickOk}
              onClickCancel={() => {
                setShowRemovePlayerModal(false);
              }}
              headerTitle={t("REMOVE_PLAYER")}
            >
              <Text variant="mediumText15DotColor">
                {t("ARE_YOU_SURE_YOU_WANT_TO_REMOVE_PLAYER_FROM_TEAM")}
              </Text>
            </ModalComponent>
          )}
        </VStack>
      )
      //   }
      //   ifFalse={<LoaderComponent />}
      // />
    );
  }
);
