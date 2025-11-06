import {
  HStack,
  Image,
  Pressable,
  Text,
  View,
  VStack,
} from "@gluestack-ui/themed";
import React, { useCallback, useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { useSelector } from "react-redux";
import { IdValue } from "../../interfaces/ScoringInterface";
import { getPlayerActiveYears, getSelectedMatch } from "../../store/selector";
import { newDesignColors } from "../../styles/colors";
import { width } from "../../utils/common";
import { RESOURCE_URL } from "../../utils/constants";
import { InfoCardDropdown } from "../InfoCardDropdown";
import ModalComponent from "../ModalComponent";
import { SelectModalComponent } from "../SelectModalComponent";
import { ViewShotComponent } from "../ViewShotComponent";
import { ViewShotComponentHandlerProps } from "../ViewShotComponent/ViewShotComponent.interface";
import { inningsData, seriesTypes } from "./PlayerAnalyticsHeader.helpers";
import { PlayerAnalyticsHeaderProps } from "./PlayerAnalyticsHeader.interface";

export const PlayerAnalyticsHeader = ({
  title,
  enableFilter = true,
  enableShare = true,
  children,
  getFiltersString,
  bowlingStyleData,
  battingStyleData,
  showBowlingStyleFilter = false,
  showBattingStyleFilter = false,
  getBattingStyle,
  getBowlingStyle,
}: PlayerAnalyticsHeaderProps) => {
  const { t } = useTranslation();

  const playerActiveYears = useSelector(getPlayerActiveYears);
  const viewShotRef = useRef<ViewShotComponentHandlerProps>();
  const selectedMatch = useSelector(getSelectedMatch);

  const viewRef = useRef(null);

  const [openFilter, setOpenFilter] = useState(false);
  const [selectedSeriesType, setSelectedSeriesType] = useState<IdValue>(
    seriesTypes[0]
  );
  const [selectedInnings, setSelectedInnings] = useState<IdValue>(
    inningsData[0]
  );
  const [selectedYear, setSelectedYear] = useState<IdValue>();
  const [selectedBattingStyle, setSelectedBattingStyle] = useState<IdValue>();
  const [selectedBowlingStyle, setSelectedBowlingStyle] = useState<IdValue>();

  const [openSeriesModal, setOpenSeriesModal] = useState(false);
  const [openYearModal, setOpenYearModal] = useState(false);
  const [openInningsModal, setOpenInningsModal] = useState(false);
  const [openBattingStyleModal, setOpenBattingStyleModal] = useState(false);
  const [openBowlingStyleModal, setOpenBowlingStyleModal] = useState(false);

  const getFinalQueryString = () => {
    let qureyStr = "";
    if (selectedSeriesType) {
      qureyStr += `seriesType=${selectedSeriesType?.id}&`;
    }
    if (selectedInnings && selectedInnings?.id !== "") {
      qureyStr += `innings=${selectedInnings?.id}&`;
    }
    if (selectedInnings && selectedYear?.id) {
      qureyStr += `year=${selectedYear?.id}&`;
    }
    if (selectedBattingStyle) {
      qureyStr += `battingStyle=${encodeURIComponent(
        selectedBattingStyle?.id
      )}&`;
    }
    if (selectedBowlingStyle) {
      qureyStr += `bowlingStyle=${encodeURIComponent(
        selectedBowlingStyle?.id
      )}`;
    }

    getFiltersString?.(qureyStr);
  };

  const filterCloseHandler = useCallback(() => {
    setOpenFilter(false);
  }, []);

  const onConfirmFilterHandler = useCallback(() => {
    getFinalQueryString();
    filterCloseHandler();
  }, [
    selectedSeriesType,
    selectedInnings,
    selectedYear,
    selectedBattingStyle,
    selectedBowlingStyle,
  ]);

  const closeSeriesModalHandler = useCallback(() => {
    setOpenSeriesModal(false);
  }, []);

  const closeInningsModalHandler = useCallback(() => {
    setOpenInningsModal(false);
  }, []);

  const closeYearModalHandler = useCallback(() => {
    setOpenYearModal(false);
  }, []);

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
              {selectedSeriesType?.value}
            </Text>
            {/* <Text variant="mediumText10DotColor" textAlign="center">{`${
              moment(matchInfoHeaders?.matchDate, 'MM/DD/YYYY').format(
                'MMM DD, YYYY',
              ) ?? ''
            }`}</Text> */}
          </VStack>
          <View bg={newDesignColors.white} w={width}>
            {children}
          </View>
          <HStack
            justifyContent="center"
            gap={7}
            mt={5}
            alignItems="center"
            p={10}
            bg={newDesignColors.backgroundColor}
          >
            <Text variant="mediumText11DotColor">Live Scoring in</Text>
            <Image
              source={require("../../../assets/icons/logo.png")}
              h={80}
              w={60}
              alt=""
            />
          </HStack>
        </ViewShotComponent>
      </View>
    );
  };

  const closeBattingStyleModalHandler = useCallback(() => {
    setOpenBattingStyleModal(false);
  }, []);

  const closeBowlingStyleModalHandler = useCallback(() => {
    setOpenBowlingStyleModal(false);
  }, []);

  useEffect(() => {
    playerActiveYears && setSelectedYear({ id: "", value: "Overall" });
  }, [playerActiveYears]);

  return (
    <VStack>
      <HStack alignItems="center" justifyContent="space-between" py={15}>
        <Text variant="bold15Black">{title}</Text>
        <HStack alignItems="center" gap={15}>
          {enableFilter && (
            <Pressable onPress={() => setOpenFilter(true)}>
              <Image
                source={require("../../../assets/icons/filter.png")}
                h={18}
                w={18}
                alt=""
              />
            </Pressable>
          )}
          {enableShare && (
            <Pressable onPress={() => viewShotRef.current?.captureHandler()}>
              <Image
                source={require("../../../assets/icons/share.png")}
                h={20}
                w={20}
                alt=""
              />
            </Pressable>
          )}
        </HStack>
      </HStack>
      <View
        bg={newDesignColors.white}
        py={10}
        borderWidth={1}
        borderRadius={10}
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
              title={t("SERIES_TYPE")}
              value={(selectedSeriesType?.value as string) ?? "None"}
              onPress={() => setOpenSeriesModal(true)}
            />
            <InfoCardDropdown
              title={t("INNINGS")}
              value={(selectedInnings?.value as string) ?? "None"}
              onPress={() => setOpenInningsModal(true)}
            />
            <InfoCardDropdown
              title={t("YEAR")}
              value={(selectedYear?.value as string) ?? "None"}
              onPress={() => setOpenYearModal(true)}
            />
            {showBattingStyleFilter && (
              <InfoCardDropdown
                title={t("BATTING_STYLE")}
                value={(selectedBattingStyle?.value as string) ?? "Overall"}
                onPress={() => setOpenBattingStyleModal(true)}
              />
            )}
            {showBowlingStyleFilter && (
              <InfoCardDropdown
                title={t("BOWLING_STYLE")}
                value={(selectedBowlingStyle?.value as string) ?? "Overall"}
                onPress={() => setOpenBowlingStyleModal(true)}
              />
            )}
          </VStack>
        </ModalComponent>
      )}

      {openSeriesModal && (
        <SelectModalComponent
          showModal={openSeriesModal}
          data={seriesTypes}
          value={selectedSeriesType}
          headerTitle={t("SERIES_TYPE")}
          onClickCancel={closeSeriesModalHandler}
          onClose={closeSeriesModalHandler}
          onClickOk={setSelectedSeriesType}
        />
      )}

      {openInningsModal && (
        <SelectModalComponent
          headerTitle={t("INNINGS")}
          showModal={openInningsModal}
          data={inningsData}
          value={selectedInnings}
          onClickCancel={closeInningsModalHandler}
          onClose={closeInningsModalHandler}
          onClickOk={setSelectedInnings}
        />
      )}

      {openYearModal && (
        <SelectModalComponent
          headerTitle={t("YEAR")}
          value={selectedYear}
          showModal={openYearModal}
          data={[{ id: "", value: "Overall" }, ...(playerActiveYears ?? [])]}
          onClickCancel={closeYearModalHandler}
          onClose={closeYearModalHandler}
          onClickOk={setSelectedYear}
        />
      )}

      {openBattingStyleModal && (
        <SelectModalComponent
          headerTitle={t("BATTING_STYLE")}
          value={selectedBattingStyle}
          showModal={openBattingStyleModal}
          data={[{ id: "", value: "Overall" }, ...(battingStyleData ?? [])]}
          onClickCancel={closeBattingStyleModalHandler}
          onClose={closeBattingStyleModalHandler}
          onClickOk={setSelectedBattingStyle}
        />
      )}

      {openBowlingStyleModal && (
        <SelectModalComponent
          headerTitle={t("BOWLING_STYLE")}
          value={selectedBowlingStyle}
          showModal={openBowlingStyleModal}
          data={[{ id: "", value: "Overall" }, ...(bowlingStyleData ?? [])]}
          onClickCancel={closeBowlingStyleModalHandler}
          onClose={closeBowlingStyleModalHandler}
          onClickOk={setSelectedBowlingStyle}
        />
      )}
    </VStack>
  );
};
