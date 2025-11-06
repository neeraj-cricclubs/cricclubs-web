import {
  FlatList,
  HStack,
  Image,
  Pressable,
  Text,
  View,
} from "@gluestack-ui/themed";
import { RouteProp } from "@react-navigation/native";
import { unwrapResult } from "@reduxjs/toolkit";
import React, { useCallback, useEffect, useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import { ScrollView } from "react-native";
import { useSelector } from "react-redux";
import { fetchMatchCreationDetailsThunk } from "../../api/thunks/createMatchThunk";
import CustomButton from "../../components/CustomButton";
import { LiveScoringCardComponent } from "../../components/LiveScoringCardComponent";
import ModalComponent from "../../components/ModalComponent";
import { Radio } from "../../components/Radio";
import { SearchUmpireComponent } from "../../components/SearchUmpireComponent";
import { StackParamsList } from "../../interfaces/NavigationInterface";
import { AppStackParamList } from "../../routes/AppStack";
import {
  clearMatchDetails,
  setOvers,
  setUmpire1,
  setUmpire1TeamId,
  setUmpire2,
  setUmpire2TeamId,
} from "../../store/slices/createMatchSlice";
import { dispatch, ReducerState } from "../../store/store";
import { newDesignColors } from "../../styles/colors";
import {
  formatDateMonth,
  formatTimeTo12Hour,
  getMatchType,
  getOvers,
  SeriesType,
} from "../../utils/common";

interface MatchPreviewScreenProps<T extends keyof AppStackParamList>
  extends StackParamsList<T> {
  route: RouteProp<
    { params: { selectedFixtureDetails: any; matchType: string } },
    "params"
  >;
}

const InfoBlock = React.memo(
  ({ label, value }: { label: string; value: string }) => (
    <View gap={6} flex={1}>
      <Text variant="mediumText11DotColor">{label}</Text>
      <Text variant="mediumText12Black">{value}</Text>
    </View>
  )
);

export const MatchPreviewScreen = React.memo(
  ({ navigation, route }: MatchPreviewScreenProps<"matchPreviewScreen">) => {
    const { selectedFixtureDetails, matchType = "" } = route.params ?? {};

    const { t } = useTranslation();

    const overs = useSelector(
      (state: ReducerState) => state.createMatch?.noOfOvers
    );
    const matchDetails = useSelector(
      (state: ReducerState) => state.createMatch?.matchDetails
    );

    const [isOversModalOpen, setIsOversModalOpen] = useState(false);
    const [selectedOvers, setSelectedOvers] = useState<{
      id: string;
      value: number;
    }>(overs);

    const oversData = useMemo(() => getOvers(), []);

    useEffect(() => {
      (async () => {
        const response = unwrapResult(
          await dispatch(
            fetchMatchCreationDetailsThunk({
              clubId: selectedFixtureDetails?.clubId,
              fixtureId: selectedFixtureDetails?.fixtureId,
            })
          )
        );

        dispatch(
          setUmpire1({
            id: response?.data?.umpire1Id,
            value: response?.data?.umpire1Name,
          })
        );
        dispatch(
          setUmpire2({
            id: response?.data?.umpire2Id,
            value: response?.data?.umpire2Name,
          })
        );
        dispatch(
          setUmpire1TeamId({
            id: response?.data?.umpireTP1Id,
            value: response?.data?.umpire1TeamName,
          })
        );
        dispatch(
          setUmpire2TeamId({
            id: response?.data?.umpireTP2Id,
            value: response?.data?.umpire2TeamName,
          })
        );

        const maxOvers = response?.data?.maxOvers;

        dispatch(
          setOvers({
            id: maxOvers ? `${maxOvers}` : "20",
            value: maxOvers ? maxOvers : 20,
          })
        );
      })();
    }, []);

    const oversModalCloseHandler = useCallback(() => {
      setIsOversModalOpen(false);
      setSelectedOvers(overs);
    }, [overs]);

    const onSelectOverHandler = useCallback(() => {
      setIsOversModalOpen(false);
      dispatch(setOvers(selectedOvers));
    }, [selectedOvers]);

    const renderItem = useCallback(
      ({ item, index }: { item: string; index: number }) => {
        return (
          <Radio
            label={item?.[1]}
            handlePress={() => {
              setSelectedOvers({ id: item?.[0], value: Number(item?.[1]) });
            }}
            isActive={selectedOvers?.id === item?.[0]}
            key={index}
          />
        );
      },
      [selectedOvers]
    );

    const flatListData = useMemo(() => {
      return Object.entries(oversData);
    }, [oversData]);

    useEffect(() => {
      return () => {
        dispatch(clearMatchDetails({}));
      };
    }, []);

    return (
      <ScrollView
        style={{
          flex: 1,
          flexGrow: 1,
          paddingTop: 10,
          paddingHorizontal: 13,
        }}
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={{ flexGrow: 1 }}
        scrollEnabled
        nestedScrollEnabled
      >
        <LiveScoringCardComponent
          item={selectedFixtureDetails}
          type={matchType}
          onPress={() => {}}
        />

        <Text mt={15} mb={10} variant="cardText">
          {t("PREVIEW")}
        </Text>

        <View
          p={13}
          pb={0}
          borderWidth={1}
          borderRadius={15}
          bg={newDesignColors.white}
          borderColor={newDesignColors.borderColor}
        >
          <View
            pb={12}
            borderBottomWidth={1}
            borderBottomColor={newDesignColors.borderColor}
          >
            <InfoBlock
              label={t("SERIES")}
              value={selectedFixtureDetails?.seriesName}
            />
          </View>
          <HStack
            py={12}
            flex={1}
            borderBottomWidth={1}
            borderBottomColor={newDesignColors.borderColor}
          >
            <InfoBlock
              label={t("MATCH_TYPE")}
              value={getMatchType(selectedFixtureDetails?.matchType)}
            />
            <InfoBlock
              label={t("SERIES_TYPE")}
              value={SeriesType?.[selectedFixtureDetails?.seriesType]}
            />
          </HStack>
          <HStack
            py={12}
            flex={1}
            borderBottomWidth={1}
            borderBottomColor={newDesignColors.borderColor}
          >
            <InfoBlock
              label={t("MATCH_TIME")}
              value={formatTimeTo12Hour(selectedFixtureDetails?.time)}
            />
            <InfoBlock
              label={t("MATCH_DATE")}
              value={formatDateMonth(selectedFixtureDetails?.date)}
            />
          </HStack>
          {SeriesType[selectedFixtureDetails?.seriesType] !== "Test" && (
            <Pressable my={4} onPress={() => setIsOversModalOpen(true)}>
              <HStack
                alignItems="center"
                justifyContent="space-between"
                py={13}
              >
                <Text variant="mediumText12Black">
                  {overs?.value ? `${overs?.value} Overs` : `20 Overs`}
                </Text>
                <Image
                  style={{ width: 23, height: 23 }}
                  source={require("../../../assets/icons/arrowDropdown.png")}
                  alt=""
                />
              </HStack>
            </Pressable>
          )}
        </View>

        <Text mt={15} mb={10} variant="cardText">
          {t("SELECT_MATCH_OFFICIALS")}
        </Text>
        <View zIndex={999}>
          <SearchUmpireComponent
            umpire1Name={matchDetails?.umpire1Id}
            umpire2Name={matchDetails?.umpire2Id}
          />
        </View>

        <CustomButton
          textVariant="semiBoldText12White"
          title={t("CONTINUE")}
          onPress={() => {
            navigation.navigate("playerSelectionScreen");
          }}
          pressableStyle={{
            marginTop: 45,
            marginBottom: 40,
            alignSelf: "stretch",
          }}
        />
        {isOversModalOpen && (
          <ModalComponent
            leftButtonTitle={t("CANCEL")}
            showModal={isOversModalOpen}
            headerTitle={t("OVERS_PER_INNINGS")}
            onClickOk={onSelectOverHandler}
            onClose={oversModalCloseHandler}
            rightButtonTitle={t("SAVE_CAMEL_CASE")}
            onClickCancel={oversModalCloseHandler}
            headerTitleStyle={{ paddingTop: 10 }}
            contentStyle={{
              maxHeight: "46%",
              maxWidth: "70%",
              backgroundColor: newDesignColors.white,
            }}
          >
            <FlatList
              mx={10}
              data={flatListData}
              renderItem={renderItem}
              maxToRenderPerBatch={8}
              keyExtractor={(item) => {
                return item?.[0];
              }}
            />
          </ModalComponent>
        )}
      </ScrollView>
    );
  }
);
