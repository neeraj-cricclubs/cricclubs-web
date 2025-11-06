import { useIsFocused, useNavigation } from "@react-navigation/native";
import React from "react";
import { useSelector } from "react-redux";
import { FixtureCardAnimatedScrollView } from "../../components/FixtureCardAnimatedScrollView";
import { MvpPlayersComponent } from "../../components/MvpPlayersComponent";
import { getSelectedMatch } from "../../store/selector";
import { View } from "@gluestack-ui/themed";
import { setSelectedPlayerId } from "../../store/slices/userProfileSlice";
import { dispatch } from "../../store/store";

export const MvpScreen = React.memo(() => {
  const navigation = useNavigation();
  const selectedMatch = useSelector(getSelectedMatch);

  const handlePlayerPress = (playerId: number) => {
    dispatch(setSelectedPlayerId(playerId));
    navigation.navigate("UserProfileTabs");
  };

  return (
    <FixtureCardAnimatedScrollView>
      <View px={13}>
        <MvpPlayersComponent
          clubId={selectedMatch?.clubId ?? 0}
          matchId={selectedMatch?.matchId}
          hasViewMoreOption={false}
          maxmimumPlayersTobeRender={5}
          disablePlayerSelection={true}
          onPlayerPress={handlePlayerPress}
        />
      </View>
    </FixtureCardAnimatedScrollView>
  );
});
