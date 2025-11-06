import { useToast } from "@gluestack-ui/themed";
import { createDrawerNavigator } from "@react-navigation/drawer";
import React, { useEffect, useMemo, useState } from "react";
import RNOneSignal from "react-native-onesignal";
import { useSelector } from "react-redux";
import { parseQueryParams, redirectToBrowser } from "../../deeplinkingSchema";
import { DrawerContent } from "../components/DrawerContent";
import LoaderComponent from "../components/LoaderComponent";
import { ScoreCardController } from "../controllers/ScoreCardController";
import { getDeeplinkPath } from "../store/selector";
import { setDeeplinkPath } from "../store/slices/deeplinkingSlice";
import { setSelectedSeries } from "../store/slices/filterSlice";
import { setSelectedSeriesId } from "../store/slices/leagueSeriesSlice";
import {
  setLeagueTeamFilter,
  setMatchesResultFilter,
  setSelectedLeague,
} from "../store/slices/leaguesSlice";
import {
  setSelectedClubId,
  setSelectedTeam,
} from "../store/slices/leagueTeamSlice";
import { setSelectedMatch } from "../store/slices/myMatchesSlice";
import { clearScorecardData } from "../store/slices/scoreCardSlice";
import {
  setSelectedPlayerId,
  setSelectedUserId,
} from "../store/slices/userProfileSlice";
import { dispatch, ReducerState } from "../store/store";
import { userProfileNavigationHandler } from "../utils/common";
import { MY_GAMES_SCREEN, SCHEDULE } from "../utils/strings";
import HomeTabs from "./HomeTabs";

const Drawer = createDrawerNavigator();

export const MyDrawer = ({ navigation }: { navigation: any }) => {
  const deeplinkPath = useSelector(getDeeplinkPath);
  const loginDetails = useSelector(
    (state: ReducerState) => state.login.loginDetails
  );

  const [bgLoading, setBgLoading] = useState(false);
  const [initialRouteName, setInitialRouteName] = useState<{
    initialRouteName?: string;
    mygamesInitialScreen?: string;
  }>({});

  const toast = useToast();

  const handleNotificationOpened = async (data: any) => {
    // do something when a notification is opened
    // Just a note that the data is a different place here!
    const jsonData = data;
    console.log("data 395: ", jsonData);
    console.log("data.notification 395: ", jsonData["notification"]);
    const jsonDataNotifi = jsonData["notification"];
    console.log(
      "data.notification.additionalData 395: ",
      jsonDataNotifi["additionalData"]
    );

    if (jsonDataNotifi && jsonDataNotifi["additionalData"]) {
      const additionalData = jsonDataNotifi["additionalData"];
      console.log("handleNotificationOpened", additionalData);
      // alert('handleNotificationOpened ' + JSON.stringify(additionalData))
      // redirect to chat page and open users window to chat
      if (
        additionalData["notificationType"] == "chat" &&
        additionalData["userId"]
      ) {
        // this.router.navigate(['/maintabs/chat'], { state: { userId: additionalData['userId'], tabname: 'chat', isNotification: true } });
      }
      if (
        additionalData["page"] == "News" &&
        additionalData["clubId"] &&
        additionalData["newsId"]
      ) {
        // redirect to News detail page
        // this.router.navigate(['/maintabs/news-blog-detail'], { state: { navigateTo: '/maintabs/mygames', clubId: additionalData['clubId'], newsId: additionalData['newsId'], type: 'News', isNotification: true }});
      }
      if (
        additionalData["page"] == "Match" &&
        additionalData["clubId"] &&
        (additionalData["matchId"] || additionalData["matchID"])
      ) {
        // redirect to scorecard page
        const matchId = additionalData["matchId"] || additionalData["matchID"];
        dispatch(clearScorecardData({}));
        dispatch(
          setSelectedMatch({
            clubId: additionalData["clubId"],
            matchId: matchId,
          })
        );

        const scoreCardController = new ScoreCardController();

        navigation.navigate("ScoreCardScreen", {
          enableShare: true,
          showReload: true,
          onPressRefresh: () => {
            scoreCardController.refreshScorecard();
          },
          initialTab: 0,
        });
      }
      if (
        additionalData["page"] == "Scorecard" &&
        additionalData["clubId"] &&
        (additionalData["matchId"] || additionalData["matchID"])
      ) {
        // redirect to scorecard page
        const matchId = additionalData["matchId"] || additionalData["matchID"];
        dispatch(clearScorecardData({}));
        dispatch(
          setSelectedMatch({
            clubId: additionalData["clubId"],
            matchId: matchId,
          })
        );

        const scoreCardController = new ScoreCardController();

        navigation.navigate("ScoreCardScreen", {
          enableShare: true,
          showReload: true,
          onPressRefresh: () => {
            scoreCardController.refreshScorecard();
          },
          initialTab: 3,
        });
      }
      if (
        additionalData["page"] == "Fixture" &&
        additionalData["clubId"] &&
        additionalData["fixtureId"]
      ) {
        // redirect to my schedule page, there is no schedule detail page so redirecting to my schedule list page
        // additionalData['clubId'] additionalData['fixtureId']
        // no need to pass other params, will later pass when we'll have detail page
        // this.router.navigate(['/maintabs/mygames'], { state: {segment: 'schedule'}});
        // this.router.navigate(['/maintabs/my-games'], { state: {segment: 'schedule'}});
        setInitialRouteName({
          initialRouteName: MY_GAMES_SCREEN,
          mygamesInitialScreen: SCHEDULE,
        });
      }
      if (
        additionalData["notificationType"] == "connectRequest" &&
        additionalData["userId"]
      ) {
        setBgLoading(true);
        await userProfileNavigationHandler({
          id: additionalData["userId"],
          navigation,
          toast,
        });
        setBgLoading(false);
      }
      if (
        additionalData["page"] == "Team" &&
        additionalData["clubId"] &&
        additionalData["fixtureId"]
      ) {
        const schedule = {
          fixtureId: additionalData["fixtureId"],
          clubId: additionalData["clubId"],
        };
        // this.openTeamAvailabilityModal(schedule);
      }
      if (additionalData["page"] == "Post" && additionalData["postId"]) {
        navigation.navigate("PostDetailsScreen", {
          postId: additionalData["postId"],
        });
      }
      if (additionalData["page"] == "UserProfile" && additionalData["userId"]) {
        setBgLoading(true);
        await userProfileNavigationHandler({
          id: additionalData["userId"],
          navigation,
          toast,
        });
        setBgLoading(false);
      }
    }
  };

  const deeplinkNavigationHandler = () => {
    if (deeplinkPath && navigation) {
      try {
        const [pathWithoutQuery, queryString] = deeplinkPath.split("?");
        const parsedPath = pathWithoutQuery;
        const queryParams = parseQueryParams(queryString || "");
        const analyticsPaths = [
          "/graphs.do",
          "/graphsView.do",
          "/manhattan.do",
          "/worm.do",
          "/runrate.do",
          "/typeOfRuns.do",
          "/wagon.do",
          "/extras.do",
          "/batsman.do",
          "/bowler.do",
          "/ballByBallTeam1.do",
          "/ballByBallTeam2.do",
        ];

        if (parsedPath.includes("/home.do")) {
          dispatch(setSelectedLeague({ clubId: queryParams["clubId"] }));
          dispatch(setDeeplinkPath(undefined));
          // navigation.navigate("LeagueTabs");

          navigation.navigate("LeagueTabs", {
            enableShare: true,
            showReload: true,
            initialTab: 0,
          });
        } else if (parsedPath.includes("/listMatches.do")) {
          dispatch(setSelectedLeague({ clubId: queryParams["clubId"] }));
          //  dispatch(setSelectedYear({ id: queryParams["clubId"] }));
          dispatch(setDeeplinkPath(undefined));

          navigation.navigate("LeagueTabs", {
            enableShare: true,
            showReload: true,
            initialTab: 1,
          });
        } else if (parsedPath.includes("/fixtures.do")) {
          dispatch(setSelectedLeague({ clubId: queryParams["clubId"] }));
          //  dispatch(setSelectedYear({ id: queryParams["clubId"] }));
          dispatch(setDeeplinkPath(undefined));

          navigation.navigate("LeagueTabs", {
            enableShare: true,
            showReload: true,
            initialTab: 1,
          });

          // navigation.navigate("LeagueTabs");
        } else if (parsedPath.includes("/viewPointstable.do")) {
          dispatch(setSelectedLeague({ clubId: queryParams["clubId"] }));
          dispatch(setDeeplinkPath(undefined));
          dispatch(
            setSelectedSeries({ id: "All Series", seriesName: "All Series" })
          );

          navigation.navigate("LeagueTabs", {
            enableShare: true,
            showReload: true,
            initialTab: 2,
          });

          // navigation.navigate("LeagueTabs");
        } else if (parsedPath.includes("/playerRankings.do")) {
          dispatch(setSelectedLeague({ clubId: queryParams["clubId"] }));
          dispatch(setDeeplinkPath(undefined));
          dispatch(
            setSelectedSeries({ id: "All Series", seriesName: "All Series" })
          );

          navigation.navigate("LeagueTabs", {
            enableShare: true,
            showReload: true,
            initialTab: 3,
          });
          // navigation.navigate("LeagueTabs");
        } else if (parsedPath.includes("/viewTeams.do")) {
          dispatch(setSelectedLeague({ clubId: queryParams["clubId"] }));
          dispatch(setDeeplinkPath(undefined));
          dispatch(
            setSelectedSeries({ id: "All Series", seriesName: "All Series" })
          );

          navigation.navigate("LeagueTabs", {
            enableShare: true,
            showReload: true,
            initialTab: 4,
          });
          // navigation.navigate("LeagueTabs");
        } else if (parsedPath.includes("/viewAllLeagues.do")) {
          dispatch(setSelectedLeague({ clubId: queryParams["clubId"] }));
          dispatch(setDeeplinkPath(undefined));

          navigation.navigate("LeagueTabs", {
            enableShare: true,
            showReload: true,
            initialTab: 5,
          });
          // navigation.navigate("LeagueTabs");
        } else if (parsedPath.includes("/albums.do")) {
          dispatch(setSelectedLeague({ clubId: queryParams["clubId"] }));
          //  dispatch(setSelectedSeriesId(id:queryParams["league"]));
          dispatch(setDeeplinkPath(undefined));

          navigation.navigate("LeagueTabs", {
            enableShare: true,
            showReload: true,
            initialTab: 6,
          });
          // navigation.navigate("LeagueTabs");
        } else if (parsedPath.includes("/documents.do")) {
          dispatch(setSelectedLeague({ clubId: queryParams["clubId"] }));
          dispatch(setDeeplinkPath(undefined));

          navigation.navigate("LeagueTabs", {
            enableShare: true,
            showReload: true,
            initialTab: 7,
          });
          // navigation.navigate("LeagueTabs");
        } else if (parsedPath === "/maintabs/post-details") {
          // dispatch(setDeeplinkPath(undefined));
          navigation.navigate("PostDetailsScreen", {
            postId: queryParams["postId"],
          });
        } else if (parsedPath.includes("/viewScorecard.do")) {
          dispatch(setDeeplinkPath(undefined));
          dispatch(clearScorecardData({}));
          dispatch(
            setSelectedMatch({
              clubId: queryParams["clubId"],
              matchId: queryParams["matchId"],
            })
          );

          const scoreCardController = new ScoreCardController();

          return {
            routes: [
              previousScreen,
              {
                name: "ScoreCardScreen",
                params: {
                  enableShare: true,
                  showReload: true,
                  showVideo: queryParams["isStream"] === "true",
                  onPressRefresh: () => {
                    scoreCardController.refreshScorecard();
                  },
                },
              },
            ],
          };
        } else if (parsedPath.includes("/info.do")) {
          dispatch(setDeeplinkPath(undefined));
          dispatch(clearScorecardData({}));
          dispatch(
            setSelectedMatch({
              clubId: queryParams["clubId"],
              matchId: queryParams["matchId"],
            })
          );

          const scoreCardController = new ScoreCardController();

          return {
            routes: [
              previousScreen,
              {
                name: "ScoreCardScreen",
                params: {
                  enableShare: true,
                  showReload: true,
                  initialTab: 0,
                  onPressRefresh: () => {
                    scoreCardController.refreshScorecard();
                  },
                },
              },
            ],
          };
        } else if (
          parsedPath.includes("/fullScorecard.do") ||
          parsedPath.includes("/viewScorecardPrint.do")
        ) {
          dispatch(setDeeplinkPath(undefined));
          dispatch(clearScorecardData({}));
          dispatch(
            setSelectedMatch({
              clubId: queryParams["clubId"],
              matchId: queryParams["matchId"],
            })
          );

          const scoreCardController = new ScoreCardController();

          return {
            routes: [
              previousScreen,
              {
                name: "ScoreCardScreen",
                params: {
                  enableShare: true,
                  showReload: true,
                  initialTab: 3,
                  onPressRefresh: () => {
                    scoreCardController.refreshScorecard();
                  },
                },
              },
            ],
          };
        } else if (
          parsedPath.includes("/ballbyball.do") ||
          parsedPath.includes("/overbyoverscoreview.do")
        ) {
          dispatch(setDeeplinkPath(undefined));
          dispatch(clearScorecardData({}));
          dispatch(
            setSelectedMatch({
              clubId: queryParams["clubId"],
              matchId: queryParams["matchId"],
            })
          );

          const scoreCardController = new ScoreCardController();

          return {
            routes: [
              previousScreen,
              {
                name: "ScoreCardScreen",
                params: {
                  enableShare: true,
                  showReload: true,
                  initialTab: 2,
                  onPressRefresh: () => {
                    scoreCardController.refreshScorecard();
                  },
                },
              },
            ],
          };
        } else if (analyticsPaths.some((p) => parsedPath.includes(p))) {
          dispatch(setDeeplinkPath(undefined));
          dispatch(clearScorecardData({}));
          dispatch(
            setSelectedMatch({
              clubId: queryParams["clubId"],
              matchId: queryParams["matchId"],
            })
          );

          const scoreCardController = new ScoreCardController();

          return {
            routes: [
              previousScreen,
              {
                name: "ScoreCardScreen",
                params: {
                  enableShare: true,
                  showReload: true,
                  initialTab: 4,
                  onPressRefresh: () => {
                    scoreCardController.refreshScorecard();
                  },
                },
              },
            ],
          };
        } else if (
          parsedPath.includes("/viewLeague.do") ||
          parsedPath.includes("/series-list")
        ) {
          dispatch(setDeeplinkPath(undefined));
          const seriesId = queryParams["league"];
          const clubId = queryParams["clubId"];
          const seriesName = decodeURIComponent(queryParams["seriesName"]);

          const segments = pathWithoutQuery.split("/").filter(Boolean); // removes empty strings
          const encodedLeagueName = segments[0];
          const leagueName = decodeURIComponent(encodedLeagueName);

          dispatch(setSelectedLeague({ clubId, clubName: leagueName }));
          dispatch(
            setSelectedSeries({
              id: Number(seriesId),
              seriesName: seriesName,
            })
          );
          dispatch(
            setMatchesResultFilter({
              seriesId: Number(seriesId),
            })
          );

          dispatch(
            setLeagueTeamFilter({
              seriesId: {
                id: seriesId,
                value: seriesName,
              },
            })
          );

          navigation.navigate("LeagueSeriesTabs", {
            seriesId: Number(seriesId),
            fromDeepLink: true,
            initialTab: "Info",
          });
        } else if (parsedPath.includes("/viewLeagueResults.do")) {
          dispatch(setDeeplinkPath(undefined));
          const seriesId = queryParams["league"];
          const clubId = queryParams["clubId"];
          const seriesName = decodeURIComponent(queryParams["seriesName"]);

          const segments = pathWithoutQuery.split("/").filter(Boolean); // removes empty strings
          const encodedLeagueName = segments[0];
          const leagueName = decodeURIComponent(encodedLeagueName);

          dispatch(setSelectedLeague({ clubId, clubName: leagueName }));
          dispatch(
            setSelectedSeries({
              id: Number(seriesId),
              seriesName: seriesName,
            })
          );
          dispatch(
            setMatchesResultFilter({
              seriesId: Number(seriesId),
            })
          );

          dispatch(
            setLeagueTeamFilter({
              seriesId: {
                id: seriesId,
                value: seriesName,
              },
            })
          );

          navigation.navigate("LeagueSeriesTabs", {
            seriesId: Number(seriesId),
            fromDeepLink: true,
            initialTab: "Matches",
            matchesTab: "Results",
          });
        } else if (parsedPath.includes("/viewLeagueSchedule.do")) {
          dispatch(setDeeplinkPath(undefined));
          const seriesId = queryParams["league"];
          const clubId = queryParams["clubId"];
          const seriesName = decodeURIComponent(queryParams["seriesName"]);

          const segments = pathWithoutQuery.split("/").filter(Boolean); // removes empty strings
          const encodedLeagueName = segments[0];
          const leagueName = decodeURIComponent(encodedLeagueName);

          dispatch(setSelectedLeague({ clubId, clubName: leagueName }));
          dispatch(
            setSelectedSeries({
              id: Number(seriesId),
              seriesName: seriesName,
            })
          );
          dispatch(
            setMatchesResultFilter({
              seriesId: Number(seriesId),
            })
          );

          dispatch(
            setLeagueTeamFilter({
              seriesId: {
                id: seriesId,
                value: seriesName,
              },
            })
          );

          navigation.navigate("LeagueSeriesTabs", {
            seriesId: Number(seriesId),
            fromDeepLink: true,
            initialTab: "Matches",
            matchesTab: "Schedule",
          });
        } else if (parsedPath.includes("/viewLeaguePointstable.do")) {
          dispatch(setDeeplinkPath(undefined));
          const seriesId = queryParams["league"];
          const clubId = queryParams["clubId"];
          const seriesName = decodeURIComponent(queryParams["seriesName"]);

          const segments = pathWithoutQuery.split("/").filter(Boolean); // removes empty strings
          const encodedLeagueName = segments[0];
          const leagueName = decodeURIComponent(encodedLeagueName);

          dispatch(setSelectedLeague({ clubId, clubName: leagueName }));
          dispatch(
            setSelectedSeries({
              id: Number(seriesId),
              seriesName: seriesName,
            })
          );
          dispatch(
            setMatchesResultFilter({
              seriesId: Number(seriesId),
            })
          );

          dispatch(
            setLeagueTeamFilter({
              seriesId: {
                id: seriesId,
                value: seriesName,
              },
            })
          );

          navigation.navigate("LeagueSeriesTabs", {
            seriesId: Number(seriesId),
            fromDeepLink: true,
            initialTab: "Points Table",
          });
        } else if (parsedPath.includes("/viewLeagueBatting.do")) {
          dispatch(setDeeplinkPath(undefined));
          const seriesId = queryParams["league"];
          const clubId = queryParams["clubId"];
          const seriesName = decodeURIComponent(queryParams["seriesName"]);

          const segments = pathWithoutQuery.split("/").filter(Boolean); // removes empty strings
          const encodedLeagueName = segments[0];
          const leagueName = decodeURIComponent(encodedLeagueName);

          dispatch(setSelectedLeague({ clubId, clubName: leagueName }));
          dispatch(
            setSelectedSeries({
              id: Number(seriesId),
              seriesName: seriesName,
            })
          );
          dispatch(
            setMatchesResultFilter({
              seriesId: Number(seriesId),
            })
          );

          dispatch(
            setLeagueTeamFilter({
              seriesId: {
                id: seriesId,
                value: seriesName,
              },
            })
          );

          navigation.navigate("LeagueSeriesTabs", {
            seriesId: Number(seriesId),
            fromDeepLink: true,
            initialTab: "Player Stats",
          });
        } else if (parsedPath.includes("/viewLeaguePageTeams.do")) {
          dispatch(setDeeplinkPath(undefined));
          const seriesId = queryParams["league"];
          const clubId = queryParams["clubId"];
          const seriesName = decodeURIComponent(queryParams["seriesName"]);

          const segments = pathWithoutQuery.split("/").filter(Boolean); // removes empty strings
          const encodedLeagueName = segments[0];
          const leagueName = decodeURIComponent(encodedLeagueName);

          dispatch(setSelectedLeague({ clubId, clubName: leagueName }));
          dispatch(
            setSelectedSeries({
              id: Number(seriesId),
              seriesName: seriesName,
            })
          );
          dispatch(
            setMatchesResultFilter({
              seriesId: Number(seriesId),
            })
          );

          dispatch(
            setLeagueTeamFilter({
              seriesId: {
                id: seriesId,
                value: seriesName,
              },
            })
          );

          navigation.navigate("LeagueSeriesTabs", {
            seriesId: Number(seriesId),
            fromDeepLink: true,
            initialTab: "Teams",
          });
        } else if (parsedPath.includes("/viewSeries.do")) {
          dispatch(setDeeplinkPath(undefined));
          const seriesId = queryParams["seriesId"];
          const clubId = queryParams["clubId"];
          const seriesName = decodeURIComponent(queryParams["seriesName"]);
          dispatch(setSelectedLeague({ clubId }));
          dispatch(
            setSelectedSeries({
              id: Number(seriesId),
              seriesName: seriesName,
            })
          );
          dispatch(
            setMatchesResultFilter({
              seriesId: Number(seriesId),
            })
          );

          dispatch(
            setLeagueTeamFilter({
              seriesId: {
                id: seriesId,
                value: seriesName,
              },
            })
          );

          navigation.navigate("LeagueSeriesTabs", {
            seriesId: Number(seriesId),
            fromDeepLink: true,
          });
        } else if (parsedPath.includes("/viewTeam.do")) {
          dispatch(setDeeplinkPath(undefined));
          const seriesId = queryParams["seriesId"];
          const clubId = queryParams["clubId"];
          const teamId = queryParams["teamId"];
          dispatch(
            setSelectedSeries({
              id: Number(seriesId),
              seriesName: "",
            })
          );
          dispatch(setSelectedSeriesId(seriesId));
          dispatch(setSelectedClubId(clubId));
          dispatch(
            setSelectedLeague({
              clubId: clubId,
            } as any)
          );
          dispatch(setSelectedTeam(teamId));

          navigation.navigate("LeagueTeamTabs", {
            seriesId: Number(seriesId),
            fromDeepLink: true,
            initialTab: 0,
          });
        } else if (parsedPath.includes("/teamSchedule.do")) {
          dispatch(setDeeplinkPath(undefined));
          const seriesId = queryParams["seriesId"];
          const clubId = queryParams["clubId"];
          const teamId = queryParams["teamId"];
          dispatch(
            setSelectedSeries({
              id: Number(seriesId),
              seriesName: "",
            })
          );
          dispatch(setSelectedSeriesId(seriesId));
          dispatch(setSelectedClubId(clubId));
          dispatch(
            setSelectedLeague({
              clubId: clubId,
            } as any)
          );
          dispatch(setSelectedTeam(teamId));

          navigation.navigate("LeagueTeamTabs", {
            seriesId: Number(seriesId),
            fromDeepLink: true,
            initialTab: 1,
          });
        } else if (parsedPath.includes("/viewLeaguePointstable.do")) {
          dispatch(setDeeplinkPath(undefined));
          const seriesId = queryParams["seriesId"];
          const clubId = queryParams["clubId"];
          const teamId = queryParams["teamId"];
          dispatch(
            setSelectedSeries({
              id: Number(seriesId),
              seriesName: "",
            })
          );
          dispatch(setSelectedSeriesId(seriesId));
          dispatch(setSelectedClubId(clubId));
          dispatch(
            setSelectedLeague({
              clubId: clubId,
            } as any)
          );
          dispatch(setSelectedTeam(teamId));

          navigation.navigate("LeagueTeamTabs", {
            seriesId: Number(seriesId),
            fromDeepLink: true,
            initialTab: 2,
          });
        } else if (parsedPath.includes("/teamBatting.do")) {
          dispatch(setDeeplinkPath(undefined));
          const seriesId = queryParams["seriesId"];
          const clubId = queryParams["clubId"];
          const teamId = queryParams["teamId"];
          dispatch(
            setSelectedSeries({
              id: Number(seriesId),
              seriesName: "",
            })
          );
          dispatch(setSelectedSeriesId(seriesId));
          dispatch(setSelectedClubId(clubId));
          dispatch(
            setSelectedLeague({
              clubId: clubId,
            } as any)
          );
          dispatch(setSelectedTeam(teamId));

          navigation.navigate("LeagueTeamTabs", {
            seriesId: Number(seriesId),
            fromDeepLink: true,
            initialTab: 3,
          });
        } else if (parsedPath.includes("/teamResults.do")) {
          dispatch(setDeeplinkPath(undefined));
          const seriesId = queryParams["seriesId"];
          const clubId = queryParams["clubId"];
          const teamId = queryParams["teamId"];
          dispatch(
            setSelectedSeries({
              id: Number(seriesId),
              seriesName: "",
            })
          );
          dispatch(setSelectedSeriesId(seriesId));
          dispatch(setSelectedClubId(clubId));
          dispatch(
            setSelectedLeague({
              clubId: clubId,
            } as any)
          );
          dispatch(setSelectedTeam(teamId));

          navigation.navigate("LeagueTeamTabs", {
            seriesId: Number(seriesId),
            fromDeepLink: true,
            initialTab: 4,
          });
        } else if (parsedPath.includes("/viewPlayer.do")) {
          dispatch(setDeeplinkPath(undefined));
          const playerId = queryParams["playerId"];
          const clubId = queryParams["clubId"];
          const tab = queryParams["tab"] || "0";

          dispatch(setSelectedUserId(playerId));
          dispatch(setSelectedPlayerId(Number(playerId)));
          dispatch(setSelectedLeague({ clubId: Number(clubId) } as any));

          navigation.navigate("UserProfileTabs", {
            makeUserDetailsApiCall: true,
            initialTab: Number(tab),
            fromDeepLink: true,
          });
        } else {
          dispatch(setDeeplinkPath(undefined));
          redirectToBrowser(`https://cricclubs.com${deeplinkPath}`);
        }

        dispatch(setDeeplinkPath(undefined));
      } catch (error) {
        console.error("An error occurred while trying to open the URL:", error);
      }
    }
  };

  useEffect(() => {
    setTimeout(() => {
      deeplinkNavigationHandler();
      RNOneSignal.setNotificationOpenedHandler((jsonData: any) => {
        console.log("notificationOpenedCallback: " + JSON.stringify(jsonData));
        if (jsonData) {
          handleNotificationOpened(jsonData);
        }
      });
    }, 200);
  }, [loginDetails]);

  const memoizedHomeTabs = useMemo(
    () => () =>
      (
        <HomeTabs
          initialRouteName={initialRouteName?.initialRouteName}
          mygamesInitialScreen={initialRouteName?.mygamesInitialScreen}
        />
      ),
    [initialRouteName]
  );

  return (
    <>
      {bgLoading && <LoaderComponent isFullScreen={true} />}
      <Drawer.Navigator
        screenOptions={{
          headerShown: false,
          drawerStyle: { width: "86%" },
        }}
        drawerContent={(props) => <DrawerContent {...props} />}
      >
        <Drawer.Screen name="AppStack" component={memoizedHomeTabs} />
      </Drawer.Navigator>
    </>
  );
};
