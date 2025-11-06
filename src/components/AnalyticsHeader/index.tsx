import { HStack, Pressable, Text, View, VStack } from "@gluestack-ui/themed";
import { t } from "i18next";
import moment from "moment";
import React, {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { useSelector } from "react-redux";
import Filter from "../../../assets/svgs/filter.svg";
import Logo from "../../../assets/svgs/logo.svg";
import Share from "../../../assets/svgs/share.svg";
import { IdValue } from "../../interfaces/ScoringInterface";
import {
  getChartDataSetsData,
  getMatchInfo,
  getMatchInfoHeaders,
  getSelectedMatch,
} from "../../store/selector";
import { newDesignColors } from "../../styles/colors";
import { width } from "../../utils/common";
import { RESOURCE_URL } from "../../utils/constants";
import { InfoCardDropdown } from "../InfoCardDropdown";
import ModalComponent from "../ModalComponent";
import { SelectModalComponent } from "../SelectModalComponent";
import { ViewShotComponent } from "../ViewShotComponent";
import { ViewShotComponentHandlerProps } from "../ViewShotComponent/ViewShotComponent.interface";
import { AnalyticsHeaderProps } from "./AnalyticsHeader.interfaces";

export const AnalyticsHeader = ({
  title,
  children,
  enableFilter = false,
  enableShare = true,
  showBothTeamInFilter = true,
  getSelectedTeam,
  getSelectedBatter,
  getSelectedBowler,
  onTeamChange,
  batterData,
  bowlerData,
  selectedBatterData,
  selectedBowlerData,
}: AnalyticsHeaderProps) => {
  const chartDataSetsData = useSelector(getChartDataSetsData);
  const matchInfoHeaders = useSelector(getMatchInfoHeaders);
  const matchInfo = useSelector(getMatchInfo);
  const selectedMatch = useSelector(getSelectedMatch);

  const data = useMemo(
    () => [
      { id: "1", value: chartDataSetsData?.team1Name ?? "" },
      { id: "2", value: chartDataSetsData?.team2Name ?? "" },
    ],
    [chartDataSetsData]
  );

  const teamsData = useMemo(
    () =>
      showBothTeamInFilter ? [{ id: "both", value: "Both" }, ...data] : data,
    [showBothTeamInFilter, data]
  );
  const ref = useRef<any>();
  const viewShotRef = useRef<ViewShotComponentHandlerProps>();

  const [openFilter, setOpenFilter] = useState(false);
  const [openTeamsModal, setOpenTeamsModal] = useState(false);
  const [openBowlerModal, setOpenBowlerModal] = useState(false);
  const [openBatterModal, setOpenBatterModal] = useState(false);
  const [selectedBowler, setSelectedBowler] = useState<IdValue | undefined>(
    bowlerData?.[0]
  );
  const [selectedBatter, setSelectedBatter] = useState<IdValue | undefined>(
    batterData?.[0]
  );
  const [selectedTeam, setSelectedTeam] = useState<IdValue>(
    teamsData?.[0] ?? {}
  );

  useEffect(() => {
    setSelectedBatter(selectedBatterData);
    setSelectedBowler(selectedBowlerData);
  }, [batterData, bowlerData]);

  const filterCloseHandler = useCallback(() => {
    setOpenFilter(false);
  }, []);

  const teamsModalCloseHandler = useCallback(() => {
    setOpenTeamsModal(false);
  }, []);

  const bowlerModalCloseHandler = useCallback(() => {
    setOpenBowlerModal(false);
  }, []);

  const batterModalCloseHandler = useCallback(() => {
    setOpenBatterModal(false);
  }, []);

  const onConfirmFilterHandler = useCallback(() => {
    getSelectedTeam?.(selectedTeam);
    selectedBatter && getSelectedBatter?.(selectedBatter);
    selectedBowler && getSelectedBowler?.(selectedBowler);
    filterCloseHandler();
  }, [selectedTeam, selectedBatter, selectedBowler]);

  const FinalSharableImage = () => {
    return (
      <View
        position="absolute"
        opacity={0}
        zIndex={-200}
        backgroundColor={newDesignColors.white}
        flex={1}
      >
        <ViewShotComponent
          ref={viewShotRef}
          title="Share Image"
          message={`Check out this analytics report!${RESOURCE_URL}/viewScorecard.do?&matchId=${
            selectedMatch?.matchId
          }&clubId=${Number(selectedMatch?.clubId)}`}
          style={{ backgroundColor: newDesignColors.white }}
        >
          <HStack
            p={13}
            // borderBottomWidth={1}
            // borderBottomColor={newDesignColors.borderColor}
            bg={newDesignColors.backgroundColor}
          >
            <Text variant="bold15Black">{title}</Text>
          </HStack>
          <VStack gap={7} pt={10}>
            <Text variant="mediumText10DotColor" textAlign="center">
              {matchInfo?.seriesName}
            </Text>
            <Text variant="mediumText10DotColor" textAlign="center">{`${
              moment(matchInfoHeaders?.matchDate, "MM/DD/YYYY").format(
                "MMM DD, YYYY"
              ) ?? ""
            }`}</Text>
          </VStack>
          <View bg={newDesignColors.white} w={width}>
            {children}
          </View>
          <HStack
            justifyContent="center"
            gap={7}
            mt={5}
            alignItems="center"
            // borderTopWidth={1}
            // borderTopColor={newDesignColors.borderColor}
            p={10}
            bg={newDesignColors.backgroundColor}
          >
            <Text variant="mediumText11DotColor">Live Scoring in</Text>
            <Logo />
          </HStack>
        </ViewShotComponent>
      </View>
    );
  };

  return (
    <VStack>
      <HStack alignItems="center" justifyContent="space-between" py={15}>
        <Text variant="bold15Black">{title}</Text>
        <HStack alignItems="center" gap={15}>
          {enableFilter && (
            <Pressable onPress={() => setOpenFilter(true)}>
              <Filter />
            </Pressable>
          )}
          {enableShare && (
            <Pressable onPress={() => viewShotRef.current?.captureHandler()}>
              <Share />
            </Pressable>
          )}
        </HStack>
      </HStack>
      <View
        bg={newDesignColors.white}
        borderWidth={1}
        borderRadius={10}
        py={20}
        borderColor={newDesignColors.borderColor}
      >
        {children}
      </View>

      <FinalSharableImage />

      {openFilter && (
        <ModalComponent
          showModal={openFilter}
          onClose={filterCloseHandler}
          headerTitle={t("FILTER")}
          contentStyle={{ width: "80%" }}
          onClickCancel={filterCloseHandler}
          onClickOk={onConfirmFilterHandler}
        >
          <VStack gap={10}>
            <InfoCardDropdown
              title={t("TEAM")}
              value={(selectedTeam?.value as string) ?? ""}
              onPress={() => setOpenTeamsModal(true)}
            />
            {(batterData?.length ?? 0) > 0 && (
              <InfoCardDropdown
                title={t("BATTER")}
                value={(selectedBatter?.value as string) ?? ""}
                onPress={() => setOpenBatterModal(true)}
              />
            )}
            {(bowlerData?.length ?? 0) > 0 && (
              <InfoCardDropdown
                title={t("BOWLER")}
                value={(selectedBowler?.value as string) ?? ""}
                onPress={() => setOpenBowlerModal(true)}
              />
            )}
          </VStack>
        </ModalComponent>
      )}

      {openBatterModal && (
        <SelectModalComponent
          showModal={openBatterModal}
          headerTitle={t("BATTER")}
          onClose={batterModalCloseHandler}
          data={batterData ?? []}
          contentStyle={{ width: "70%" }}
          onClickCancel={batterModalCloseHandler}
          value={selectedBatter}
          onClickOk={setSelectedBatter}
        />
      )}

      {openBowlerModal && (
        <SelectModalComponent
          showModal={openBowlerModal}
          headerTitle={t("BOWLER")}
          onClose={bowlerModalCloseHandler}
          data={bowlerData ?? []}
          contentStyle={{ width: "70%" }}
          onClickCancel={bowlerModalCloseHandler}
          value={selectedBowler}
          onClickOk={setSelectedBowler}
        />
      )}

      {openTeamsModal && (
        <SelectModalComponent
          showModal={openTeamsModal}
          headerTitle={t("TEAMS")}
          onClose={teamsModalCloseHandler}
          data={teamsData}
          contentStyle={{ width: "70%" }}
          onClickCancel={teamsModalCloseHandler}
          value={selectedTeam}
          onClickOk={(data) => {
            onTeamChange?.(data);
            setSelectedTeam(data);
          }}
        />
      )}
    </VStack>
  );
};
