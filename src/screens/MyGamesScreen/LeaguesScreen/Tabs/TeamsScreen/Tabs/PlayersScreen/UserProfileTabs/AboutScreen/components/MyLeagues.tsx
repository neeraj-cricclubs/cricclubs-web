import { FlatList, View, VStack } from "@gluestack-ui/themed";
import { NavigationProp, useNavigation } from "@react-navigation/native";
import { t } from "i18next";
import React, { useCallback, useState } from "react";
import { useSelector } from "react-redux";
import { LeagueCard } from "../../../../../../../../../../components/LeagueCard";
import { Role } from "../../../../../../../../../../components/LeagueCard/LeagueCard.helpers";
import { LiveScoringSectionHeaderComponent } from "../../../../../../../../../../components/LiveScoringSectionHeaderComponent";
import { MyLeague } from "../../../../../../../../../../interfaces/UserProfileInterface";
import { AppStackParamList } from "../../../../../../../../../../routes/AppStack";
import { getMyLeagues } from "../../../../../../../../../../store/selector";
import { setSelectedLeague } from "../../../../../../../../../../store/slices/leaguesSlice";
import { dispatch } from "../../../../../../../../../../store/store";

export const MyLeagues = () => {
  const navigation = useNavigation<NavigationProp<AppStackParamList>>();
  const myLeagues = useSelector(getMyLeagues);

  const [showAll, setShowAll] = useState(false);

  const renderItem = useCallback(
    ({ item, index }: { item: MyLeague; index: number }) => {
      return (
        <LeagueCard
          key={index}
          item={item}
          role={item?.role as Role}
          location={item?.location}
          leagueName={item?.clubName}
          logo={item?.logo_file_path}
          onClickLeagueCard={() => {
            dispatch(setSelectedLeague(item));
            navigation.navigate("LeagueTabs");
          }}
        />
      );
    },
    []
  );

  return (
    <VStack>
      <LiveScoringSectionHeaderComponent
        title={t("MY_LEAGUES")}
        isMoreClicked={showAll}
        onPress={() => {
          setShowAll(!showAll);
        }}
      />
      <View px={13}>
        <FlatList
          flex={1}
          scrollEnabled
          data={showAll ? myLeagues : myLeagues?.slice(0, 3)}
          keyExtractor={(item) => item?.clubId?.toString()}
          renderItem={renderItem}
          contentContainerStyle={{
            paddingTop: 5,
          }}
        />
      </View>
    </VStack>
  );
};
