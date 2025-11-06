import {
  FlatList,
  HStack,
  Image,
  Pressable,
  RefreshControl,
  Text,
  VStack,
} from "@gluestack-ui/themed";
import {
  NavigationProp,
  useIsFocused,
  useNavigation,
} from "@react-navigation/native";
import { t } from "i18next";
import React, {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { Platform } from "react-native";
import { useSelector } from "react-redux";
import Check from "../../../../assets/svgs/check.svg";
import {
  fetchClubsListThunk,
  fetchSeriesList,
} from "../../../api/thunks/liveScoringThunk";
import {
  mySchedulesThunk,
  updatePlayerAvailableStatusThunk,
} from "../../../api/thunks/mySchedulesThunk";
import {
  ActionSheetComponent,
  ActionSheetComponentRefProps,
} from "../../../components/ActionSheetComponent";
import { ConditionalRender } from "../../../components/ConditionalRender";
import { EmptyDataComponent } from "../../../components/EmptyDataComponent";
import { LiveScoringDropdownComponent } from "../../../components/LiveScoringDropdownComponent";
import { LiveScoringFilterComponent } from "../../../components/LiveScoringFilterComponent";
import LoaderComponent from "../../../components/LoaderComponent";
import ModalComponent from "../../../components/ModalComponent";
import { Radio } from "../../../components/Radio";
import { SkipLoginComponent } from "../../../components/SkipLoginComponent";
import { TeamComponent } from "../../../components/TeamComponent";
import { AppStackParamList } from "../../../routes/AppStack";
import {
  getMySchedulesData,
  getMySchedulesLoading,
  getSelectedScheduleData,
  getSkipLogin,
  getUserLoginDetails,
} from "../../../store/selector";
import { Club, SeriesList } from "../../../store/slices/liveScoringSlice";
import {
  MySchedulesDataProps,
  setSelectedSchedule,
} from "../../../store/slices/mySchedulesSlice";
import { dispatch, ReducerState } from "../../../store/store";
import { newDesignColors } from "../../../styles/colors";
import { formatDate } from "../../../utils/common";
import {
  glDispatch,
  glReduxMeta,
  useGlSelector,
} from "../../../utils/perf-improvement/gl-redux/gl-redux";
import { parseDate } from "../MatchesScreen/MatchesScreen.helpers";
import { availablityData } from "./ScheduleScreen.helpers";
import {
  RenderSchedulesProps,
  ScheduleStatsProps,
} from "./ScheduleScreen.interfaces";

export const ScheduleStats = ({ imageType, value }: ScheduleStatsProps) => {
  let image = "";

  if (imageType === "avaliable")
    image = require("../../../../assets/icons/successIcon.png");
  else if (imageType === "not_available")
    image = require("../../../../assets/icons/crossIcon.png");
  else if (imageType === "not_sure")
    image = require("../../../../assets/icons/questionMark.png");

  return (
    <HStack gap={8} alignItems="center">
      <Image source={image} h={19} w={19} alt="" />
      <Text variant="mediumTextBlack">{value}</Text>
    </HStack>
  );
};

export const isToday = (date: string) => {
  const today = new Date();
  const [month, day, year] = date?.split("/").map(Number);
  const matchDate = new Date(year, month - 1, day);

  // Check if the provided date matches today's date
  return today.toDateString() === matchDate.toDateString();
};

export const calculateTimeDifference = ({
  date,
  time,
}: {
  date: string;
  time: string;
}) => {
  let str = "";
  const today = new Date();
  const [month, day, year] = date?.split("/")?.map(Number);

  // Extract hours, minutes, seconds, milliseconds, and period (AM/PM)
  const match = time.match(/(\d+):(\d+):(\d+)\.(\d+) (AM|PM)/);
  if (!match) return str;

  let [, hours, minutes, seconds, milliseconds, period] = match.map(Number);

  // Convert to 24-hour format
  if (period === "PM" && hours !== 12) {
    hours += 12;
  } else if (period === "AM" && hours === 12) {
    hours = 0;
  }

  // Create Date object
  const matchDateTime = new Date(
    year,
    month - 1,
    day,
    hours,
    minutes,
    seconds,
    milliseconds
  );

  if (matchDateTime > today) {
    const timeDiff = matchDateTime.getTime() - today.getTime();

    const hoursLeft = Math.floor((timeDiff / (1000 * 60 * 60)) % 24);
    const minutesLeft = Math.floor((timeDiff / (1000 * 60)) % 60);

    if (hoursLeft > 0 || minutesLeft > 0) {
      str = `${hoursLeft > 0 ? `${hoursLeft} h ` : ""}${minutesLeft} min`;
    }
  }
  return str;
};

export const ScheduleScreen = () => {
  const navigation = useNavigation<NavigationProp<AppStackParamList>>();

  const skipLogin = useSelector(getSkipLogin);
  const mySchedulesLoading = useSelector(getMySchedulesLoading);
  const mySchedules = useSelector(getMySchedulesData);
  const selectedSchedule = useSelector(getSelectedScheduleData);
  const clubs = useGlSelector(
    (state: ReducerState) => state.liveScoring.clubsList
  );
  const loggedInUserDetails = useSelector(getUserLoginDetails);

  const [loading, setLoading] = useState((mySchedules?.length ?? 0) < 1);
  const [showActionSheet, setShowActionSheet] = useState(false);
  const [openAvailablityModal, setOpenAvailibilityModal] = useState(false);
  const [selectedAvailibilityStatus, setSelectedAvailibilityStatus] =
    useState<string>();
  const [selectedDate, setSelectedDate] = useState<string | undefined>();
  const [selectedSeries, setSelectedSeries] = useState<SeriesList>();
  const [selectedLeague, setSelectedLeague] = useState<Club>({
    clubName: "All Leagues",
  });
  const initialRender = useRef(true);
  const actionSheetRef = useRef<ActionSheetComponentRefProps>(null);

  const isFocused = useIsFocused();

  const clubsData = useMemo(
    () => (clubs ?? [])?.filter((item) => item?.role === "Playing") ?? [],
    [clubs]
  );

  const filteredSchedules = useMemo(() => {
    return mySchedules?.filter((item) => {
      const matchesLeague =
        selectedLeague?.clubName === "All Leagues" ||
        !selectedLeague ||
        item?.clubId === selectedLeague?.clubId;

      const matchesDate =
        !selectedDate ||
        (() => {
          if (!selectedDate) return true;

          const matchDate = parseDate(item?.matchDate, "MM/DD/YYYY");
          const filterDate = parseDate(selectedDate, "DD/MM/YYYY");
          return (
            matchDate &&
            filterDate &&
            matchDate.toDateString() === filterDate.toDateString()
          );
        })();

      const matchesSeries =
        !selectedSeries || item?.seriesName === selectedSeries?.seriesName;

      return matchesLeague && matchesDate && matchesSeries;
    });
  }, [mySchedules, selectedLeague, selectedDate, selectedSeries]);

  const actionSheetItems = useMemo(() => {
    return [
      {
        title: "View Team Members Availability",
        action: () => {
          navigation.navigate("TeamMembersAvailabiltyScreen");
        },
      },
      {
        title: "Give your availability",
        action: () => {
          setOpenAvailibilityModal(true);
        },
      },
    ];
  }, []);

  const actionSheetOpenHandler = useCallback((item: MySchedulesDataProps) => {
    actionSheetRef.current?.open();
    dispatch(setSelectedSchedule(item));
  }, []);

  const availabilityModalCloseHandler = useCallback(() => {
    setOpenAvailibilityModal(false);
  }, []);

  const selectAvailabilityStatusHandler = useCallback((status?: string) => {
    setSelectedAvailibilityStatus(status);
  }, []);

  const updatePlayerAvailableStatusHandler = useCallback(async () => {
    if (selectedSchedule) {
      await dispatch(
        updatePlayerAvailableStatusThunk({
          clubId: selectedSchedule?.clubId,
          fixtureId: selectedSchedule?.fixtureId,
          playerAvailabilityStatus: selectedAvailibilityStatus ?? "",
          playerId: loggedInUserDetails?.playerId,
        })
      );
      dispatch(mySchedulesThunk({}));
      availabilityModalCloseHandler();
      selectAvailabilityStatusHandler();
    }
  }, [selectedSchedule, selectedAvailibilityStatus, loggedInUserDetails]);

  const renderSchedules = useCallback(
    ({ item, index }: RenderSchedulesProps) => {
      return (
        <Pressable
          bg={newDesignColors.white}
          borderWidth={1}
          borderColor={newDesignColors.borderColor}
          p={15}
          mb={15}
          borderRadius={8}
          onPress={() => actionSheetOpenHandler(item)}
          key={index}
        >
          <HStack alignItems="center" justifyContent="space-between">
            <VStack>
              <Text variant="mediumText12Orange">{item?.seriesName}</Text>
              {item?.location && (
                <Text variant="mediumText11DotColor">{`${item?.location}`}</Text>
              )}
            </VStack>
            <HStack alignItems="center" gap={5}>
              <Image
                source={require("../../../../assets/icons/user-octagon.png")}
                h={20}
                w={20}
                alt=""
              />
              <Text
                textTransform="capitalize"
                variant="semiBoldMediumText10Black"
              >
                {item?.playerRole}
              </Text>
            </HStack>
          </HStack>
          <HStack alignItems="center" justifyContent="space-between">
            <VStack flex={1}>
              <TeamComponent
                logo={item?.t1_logo_file_path}
                teamName={item?.teamOneName}
                meta={glReduxMeta}
              />
              <TeamComponent
                logo={item?.t2_logo_file_path}
                teamName={item?.teamTwoName}
                meta={glReduxMeta}
              />
            </VStack>
            <VStack>
              <Text variant="mediumText9" textAlign="right" mb={4}>
                {item?.time}
              </Text>
              <Text variant="mediumText12Black">
                {formatDate({ dateString: item?.date })}
              </Text>
            </VStack>
          </HStack>
          <HStack pt={15} alignItems="center" justifyContent="space-between">
            <HStack gap={10}>
              <ScheduleStats
                imageType="avaliable"
                value={item?.countOfPlayerStatus?.countOfAvailablePlayers}
              />
              <ScheduleStats
                imageType="not_available"
                value={item?.countOfPlayerStatus?.countOfNotAvailablePlayers}
              />
              <ScheduleStats
                imageType="not_sure"
                value={item?.countOfPlayerStatus?.countOfNotSurePlayers}
              />
            </HStack>

            <ConditionalRender
              condition={item?.countOfPlayerStatus?.isTeamFinalized}
              ifTrue={
                <HStack alignItems="center" gap={5}>
                  <Check width={20} height={20} />
                  <Text variant="mediumText10Black">{t("FINALIZED")}</Text>
                </HStack>
              }
              ifFalse={
                isToday(item?.date) &&
                calculateTimeDifference({
                  date: item?.date,
                  time: item?.time,
                }) !== "" && (
                  <HStack alignItems="center" gap={5}>
                    <Text variant="mediumText9DotColor">Starts in</Text>
                    <Text variant="mediumText9Orange">
                      {calculateTimeDifference({
                        date: item?.date,
                        time: item?.time,
                      })}
                    </Text>
                  </HStack>
                )
              }
            />
          </HStack>
        </Pressable>
      );
    },
    [filteredSchedules]
  );

  const keyExtractor = useCallback((_, index: number) => index.toString(), []);

  const getDataHandler = async () => {
    initialRender.current && (mySchedules?.length ?? 0) < 1 && setLoading(true);
    await glDispatch(fetchClubsListThunk({}));
    await dispatch(mySchedulesThunk({}));
    initialRender.current = false;
    setLoading(false);
  };

  useEffect(() => {
    if (isFocused) {
      if (!skipLogin) getDataHandler();
    }
  }, [isFocused]);

  if (skipLogin) {
    return <SkipLoginComponent />;
  }

  return (
    <ConditionalRender
      condition={loading}
      ifTrue={<LoaderComponent />}
      ifFalse={
        <>
          <HStack px={13} zIndex={Platform.OS === "ios" ? 9999 : undefined}>
            <LiveScoringDropdownComponent
              data={[{ clubName: "All Leagues" } as any, ...(clubsData || [])]}
              selectedLeague={selectedLeague}
              selectedItem={async (league) => {
                setSelectedLeague(league);
                await glDispatch(
                  fetchSeriesList({ clubId: Number(league?.clubId) })
                );
              }}
            />
            <LiveScoringFilterComponent
              isDisabled={false}
              onClickSave={({ dateString, series }) => {
                setSelectedDate(dateString);
                setSelectedSeries(series);
              }}
            />
          </HStack>

          <VStack flex={1} flexGrow={1}>
            <FlatList
              data={filteredSchedules}
              renderItem={renderSchedules}
              contentContainerStyle={{
                paddingHorizontal: 13,
                paddingVertical: 10,
                paddingBottom: 120,
                flexGrow: 1,
              }}
              keyExtractor={keyExtractor}
              initialNumToRender={7}
              refreshControl={
                <RefreshControl
                  refreshing={loading}
                  onRefresh={() => dispatch(mySchedulesThunk({}))}
                  colors={[newDesignColors.primaryColor]}
                />
              }
              ListEmptyComponent={
                <EmptyDataComponent title={t("MY_GAMES_SCHEDULE_EMPTY")} />
              }
            />
            <ActionSheetComponent
              actionSheetItems={actionSheetItems}
              ref={actionSheetRef}
            />

            {openAvailablityModal && (
              <ModalComponent
                showModal={openAvailablityModal}
                onClickCancel={availabilityModalCloseHandler}
                onClose={availabilityModalCloseHandler}
                headerTitle={t("SELECT_AVAILABILITY")}
                contentStyle={{ width: "70%" }}
                showHeaderDivider
                showFooterDivider
                onClickOk={updatePlayerAvailableStatusHandler}
              >
                {availablityData?.map((item) => (
                  <Pressable
                    key={item?.value}
                    flexDirection="row"
                    alignItems="center"
                    gap={15}
                    onPress={() => selectAvailabilityStatusHandler(item?.value)}
                  >
                    <Radio
                      isActive={selectedAvailibilityStatus === item?.value}
                    />
                    <Image
                      source={item?.image}
                      h={item?.imageHeight}
                      w={item?.imageWidth}
                      alt=""
                    />
                    <Text variant="mediumTextBlack">{item?.title}</Text>
                  </Pressable>
                ))}
              </ModalComponent>
            )}
          </VStack>
        </>
      }
    />
  );
};
