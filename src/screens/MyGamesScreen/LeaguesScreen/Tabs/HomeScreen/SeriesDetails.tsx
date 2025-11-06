import { FlatList, Image, Pressable, Text, View, VStack } from "@gluestack-ui/themed";
import { useNavigation } from "@react-navigation/native";
import React, { useMemo, useState } from "react";
import { useSelector } from "react-redux";
import { LiveScoringSectionHeaderComponent } from "../../../../../components/LiveScoringSectionHeaderComponent";
import { SeriesList } from "../../../../../interfaces/LeaguesInterface";
import { getNumbers } from "../../../../../store/selector";
import { setSelectedSeriesId } from "../../../../../store/slices/leagueSeriesSlice";
import {
  setLeagueTeamFilter,
  setMatchesResultFilter,
} from "../../../../../store/slices/leaguesSlice";
import { setSelectedSeries } from "../../../../../store/slices/leagueTeamSlice";
import { dispatch } from "../../../../../store/store";
import { newDesignColors } from "../../../../../styles/colors";
import { transformSeriesData } from "./LeagueHomeScreen.helpers";
import { t } from "i18next";

interface SeriesDetailsProps {
  title: string;
  showButton: boolean;
  matchingSeries: SeriesList;
  currentSeriesName?: string; 
  hideCurrentSeries?: boolean;
}

export const SeriesDetails = ({
  title,
  matchingSeries,
  showButton = true,
  currentSeriesName,
  hideCurrentSeries,
}: SeriesDetailsProps) => {
  const seriesDetails = useSelector(getNumbers) || {};

  const navigation = useNavigation();

  const data = useMemo(
    () => transformSeriesData(seriesDetails),
    [seriesDetails]
  );

    const numColumns = 4;
    const [expanded, setExpanded] = useState(false);
    const itemsPerRow = 3;
    const maxVisibleRows = 4;
    const maxVisibleItems = itemsPerRow * maxVisibleRows;

    const visibleData = expanded ? data : data.slice(0, maxVisibleItems);


  return (
    <VStack flex={1} bg={newDesignColors.backgroundColor}>
      
      <LiveScoringSectionHeaderComponent
        title={title}
        isMoreClicked={false}
        showrightArrow={true}
        hideViewMore={showButton}
        onPress={() => {
          dispatch(
            setMatchesResultFilter({ seriesId: matchingSeries?.seriesID })
          );

          dispatch(setSelectedSeries(matchingSeries?.seriesID));
          dispatch(setSelectedSeriesId(matchingSeries?.seriesID));

          dispatch(
            setLeagueTeamFilter({
              seriesId: {
                id: matchingSeries?.seriesID,
                value: matchingSeries?.seriesName,
              },
            })
          );

          navigation.navigate("LeagueSeriesTabs", {
            seriesId: matchingSeries?.seriesID,
          });
        }}
      />
      {!hideCurrentSeries && (
        <VStack
          my={5}
          mx={13}
          py={12}
          px={13}
          rounded={10}
          borderWidth={1}
          borderColor={newDesignColors.borderColor}
          bg={newDesignColors.white}
        >
            <Text variant="mediumText11DotColor">{t("CURRENT_SERIES")}</Text>
          
            <Pressable
              onPress={() => {
                navigation.navigate("LeagueSeriesTabs", {
                  seriesId: matchingSeries?.seriesID,
                });
              }}
            >
            <Text variant="semiBoldText12Black" mt={4}>
              {currentSeriesName}
            </Text>
          </Pressable>
        </VStack>
      )}
      {data.length > 0 ? (
          <>
        <FlatList
          mx={15} mt={5} 
          data={visibleData}       
          numColumns={itemsPerRow}
          keyExtractor={(item, index) => index.toString()}
          scrollEnabled={false}
          columnWrapperStyle={{ gap: 10, justifyContent: "space-between" }}
          contentContainerStyle={{
            paddingHorizontal: 13,
            backgroundColor: newDesignColors.backgroundColor,
          }}
          ItemSeparatorComponent={() => <View style={{ height: 10 }} />}
          renderItem={({ item }) => (

              
          <VStack
            py={10}
            px={16}
            flex={1}
            borderRadius={12}
            bg={newDesignColors.white}
            borderColor={newDesignColors.borderColor}
            borderWidth={0.5}
            alignItems="flex-start"
            justifyContent="center"
            shadowColor="#000"
            shadowOffset={{ width: 0, height: 1 }}
            shadowOpacity={0.1}
            shadowRadius={2}
            elevation={2}
            minHeight={70}
          >
            <Text variant="regularText11Black"
                    mb={6}
                    color={newDesignColors.dotColor}
                    numberOfLines={2}>{item?.title}</Text>
            <Text  variant="boldTextBlack"
                    textAlign="center"
                    color={newDesignColors.black}
                    fontSize={16}>{item?.value ?? 0}</Text>
            
          </VStack>
  
        )}
        
      />
    {data.length > maxVisibleItems && (
          
      // <Pressable onPress={() => setExpanded(!expanded)}>
      //   <Text
      //     textAlign="center"
      //     color={newDesignColors.primaryColor}
      //     mt={10}
      //     mb={5}
      //     variant="semiBoldText12Black"
      //   >
      //     {expanded ? "Hide Details" : "Load More Details"}
      //   </Text>
      // </Pressable>
      <Pressable
        onPress={() => setExpanded(!expanded)}
         w="100%" pb={40}
      >
        <Image
          source={
            expanded
              ? require("../../../../../../assets/icons/HideDetails.png")
              : require("../../../../../../assets/icons/load-more-details.png")
          }
          w="100%" position="absolute" bottom={expanded ? -30 : -10} 
          alt={expanded ? "Hide Details" : "Load More Details"}
          resizeMode="cover"
        />
      </Pressable>
          )}
        </>
      ) : (
        <Text>No data available</Text>
      )}
    </VStack>
              );
            };
