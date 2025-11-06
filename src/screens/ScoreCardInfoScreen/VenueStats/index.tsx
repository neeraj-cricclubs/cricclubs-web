import {
  Card,
  Divider,
  HStack,
  Text,
  View,
  VStack,
} from "@gluestack-ui/themed";
import { t } from "i18next";
import React, { useCallback, useEffect, useState } from "react";
import { useSelector } from "react-redux";
import { getMatchResultsAtGroundThunk } from "../../../api/thunks/scoreCardsThunk";
import { ConditionalRender } from "../../../components/ConditionalRender";
import LoaderComponent from "../../../components/LoaderComponent";
import {
  getMatchInfo,
  getMatchResultsAtGround,
  getSelectedMatch,
} from "../../../store/selector";
import { dispatch } from "../../../store/store";
import { NoDataComponent } from "../../AnalyticsScreen/NoDataComponent";
import { PlayerDetailsCard } from "../../MyGamesScreen/LeaguesScreen/Tabs/TeamsScreen/Tabs/PlayersScreen/UserProfileTabs/AboutScreen/components/MyInfo";
import { newDesignColors } from "../../../styles/colors";

export const VenueStats = () => {
  const selectedMatch = useSelector(getSelectedMatch);
  const matchInfo = useSelector(getMatchInfo);
  const matchResultsAtGround = useSelector(getMatchResultsAtGround);

  const [loading, setLoading] = useState(true);

  const getDataHandler = async () => {
    if (matchInfo) {
      setLoading(true);
      await dispatch(
        getMatchResultsAtGroundThunk({
          clubId: Number(selectedMatch?.clubId),
          fixtureId: Number(matchInfo?.fixtureId),
        })
      );
      setLoading(false);
    }
  };

  const getMatchLocation = useCallback(() => {
    let str = "-";
    if (matchResultsAtGround?.location) str = matchResultsAtGround?.location;
    if (matchResultsAtGround?.address)
      str += `, ${matchResultsAtGround?.address}`;

    return str;
  }, [matchResultsAtGround]);

  useEffect(() => {
    getDataHandler();
  }, [matchInfo]);

  return (
    <VStack>
      <Text variant="bold15Black" pb={10}>
        {t("VENUE_STATS")}
      </Text>
      <ConditionalRender
        condition={loading}
        ifTrue={
          <View h={100}>
            <LoaderComponent />
          </View>
        }
        ifFalse={
          <ConditionalRender
            condition={!!matchResultsAtGround}
            ifTrue={
              <Card p={13} mx={4}>
                <HStack
                  flex={1}
                  alignItems="center"
                  justifyContent="space-between"
                >
                  <PlayerDetailsCard
                    title={t("GROUND_NAME")}
                    value={getMatchLocation()}
                  />
                </HStack>
                <Divider h={1} my={12} bg={newDesignColors.borderColor} />
                <HStack
                  flex={1}
                  alignItems="center"
                  justifyContent="space-between"
                >
                  <PlayerDetailsCard
                    title={t("MATCHES_WON_BATTING_FIRST")}
                    value={
                      String(matchResultsAtGround?.matchesWonBattingFirst) ?? ""
                    }
                  />
                  <PlayerDetailsCard
                    title={t("MATCHES_WON_BATTING_SECOND")}
                    value={
                      String(matchResultsAtGround?.matchesWonBattingSecond) ??
                      ""
                    }
                  />
                </HStack>
                <Divider h={1} my={12} bg={newDesignColors.borderColor} />
                <HStack
                  flex={1}
                  alignItems="center"
                  justifyContent="space-between"
                >
                  <PlayerDetailsCard
                    title={t("AVERAGE_SCORE_BATTING_FIRST")}
                    value={
                      String(matchResultsAtGround?.avgScoreBattingFirst) ?? ""
                    }
                  />
                  <PlayerDetailsCard
                    title={t("AVERAGE_SCORE_BATTING_SECOND")}
                    value={
                      String(matchResultsAtGround?.avgScoreBattingSecond) ?? ""
                    }
                  />
                  {/* <PlayerDetailsCard
                            title={t("AVERAGE_SCORE_BATTING_FIRST")}
                            value={String(matchResultsAtGround?.avgScoreBattingFirst) ?? ""}
                          /> */}
                </HStack>
              </Card>
            }
            ifFalse={<NoDataComponent />}
          />
        }
      />
    </VStack>
  );
};
