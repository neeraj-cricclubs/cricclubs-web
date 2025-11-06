import { Linking } from "react-native";
import InAppBrowser from "react-native-inappbrowser-reborn";
import { ScoreCardController } from "./src/controllers/ScoreCardController";
import { setDeeplinkPath } from "./src/store/slices/deeplinkingSlice";
import { setSelectedSeries } from "./src/store/slices/filterSlice";
import { setSelectedSeriesId } from "./src/store/slices/leagueSeriesSlice";
import {
  setLeagueTeamFilter,
  setMatchesResultFilter,
  setSelectedLeague,
} from "./src/store/slices/leaguesSlice";
import {
  setSelectedClubId,
  setSelectedTeam,
} from "./src/store/slices/leagueTeamSlice";
import { setSelectedMatch } from "./src/store/slices/myMatchesSlice";
import { clearScorecardData } from "./src/store/slices/scoreCardSlice";
import {
  setSelectedPlayerId,
  setSelectedUserId,
} from "./src/store/slices/userProfileSlice";
import { dispatch } from "./src/store/store";

export const redirectToBrowser = async (url: string) => {
  try {
    if (await InAppBrowser.isAvailable()) {
      await InAppBrowser.open(url, {
        // iOS specific
        dismissButtonStyle: "close",
        preferredBarTintColor: "#453AA4",
        preferredControlTintColor: "white",
        readerMode: false,
        // Android specific
        showTitle: true,
        toolbarColor: "#453AA4",
        secondaryToolbarColor: "white",
        enableUrlBarHiding: true,
        enableDefaultShare: false,
        forceCloseOnRedirection: false,
      });
    } else {
      Linking.openURL(url); // fallback if IAB not available
    }
  } catch (error) {
    console.error("Failed to open in-app browser:", error);
    Linking.openURL(url); // ensure fallback always works
  }
};

export const parseQueryParams = (
  queryString: string
): Record<string, string> => {
  const params: Record<string, string> = {};
  if (!queryString) return params;

  queryString.split("&").forEach((part) => {
    const [key, value] = part.split("=");
    if (key) {
      params[decodeURIComponent(key)] = decodeURIComponent(value || "");
    }
  });

  return params;
};

export const deeplinkingConfig = {
  prefixes: [
    "https://cricclubs.com",
    "https://www.cricclubs.com",
    "https://app.cricclubs.com",
    "https://league.cricclubs.com",
  ],
  config: {
    screens: {
      myDrawer: { path: "" },
      LeagueTabs: {
        path: "home.do",
      },
      PostDetailsScreen: {
        path: "maintabs/post-details",
      },
      ScoreCardScreen: {
        path: ":leagueName/viewScorecard.do",
      },
      LeagueSeriesTabs: {
        path: ":leagueName/viewLeague.do",
      },
      LeagueTeamTabs: {
        path: "viewTeam.do",
      },
    },
  },
  getStateFromPath(path: string, config: any) {
  //     const [pathWithoutQuery, queryString] = path.split("?");
  //     const parsedPath = pathWithoutQuery;
  //     const queryParams = parseQueryParams(queryString || "");

  // //     dispatch(setDeeplinkPath(path));

  //     const previousScreen = { name: "myDrawer" };
  //     const analyticsPaths = [
  //       "/graphs.do",
  //       "/graphsView.do",
  //       "/manhattan.do",
  //       "/worm.do",
  //       "/runrate.do",
  //       "/typeOfRuns.do",
  //       "/wagon.do",
  //       "/extras.do",
  //       "/batsman.do",
  //       "/bowler.do",
  //       "/ballByBallTeam1.do",
  //       "/ballByBallTeam2.do",
  //     ];

  //     if (parsedPath.includes("/home.do")) {
  //       dispatch(setSelectedLeague({ clubId: queryParams["clubId"] }));

  //       return {
  //         routes: [
  //           previousScreen,
  //           {
  //             name: "LeagueTabs",
  //           },
  //         ],
  //       };
  //     } else if (parsedPath.includes("/listMatches.do")) {
  //       dispatch(setSelectedLeague({ clubId: queryParams["clubId"] }));
  //       //  dispatch(setSelectedYear({ id: queryParams["clubId"] }));
  //       dispatch(setDeeplinkPath(undefined));

  //       return {
  //         routes: [
  //           previousScreen,
  //           {
  //             name: "LeagueTabs",
  //             params: {
  //               enableShare: true,
  //               showReload: true,
  //               initialTab: 1,
  //             },
  //           },
  //         ],
  //       };
  //       // navigation.navigate("LeagueTabs");
  //     } else if (parsedPath.includes("/viewPointstable.do")) {
  //       dispatch(setSelectedLeague({ clubId: queryParams["clubId"] }));
  //       dispatch(setDeeplinkPath(undefined));
  //       // dispatch(
  //       //   setSelectedSeries({ id: "All Series", seriesName: "All Series" })
  //       // );

  //       return {
  //         routes: [
  //           previousScreen,
  //           {
  //             name: "LeagueTabs",
  //             params: {
  //               enableShare: true,
  //               showReload: true,
  //               initialTab: 2,
  //             },
  //           },
  //         ],
  //       };
  //       // navigation.navigate("LeagueTabs");
  //     } else if (parsedPath.includes("/fixtures.do")) {
  //       dispatch(setSelectedLeague({ clubId: queryParams["clubId"] }));
  //       dispatch(setDeeplinkPath(undefined));

  //       return {
  //         routes: [
  //           previousScreen,
  //           {
  //             name: "LeagueTabs",
  //             params: {
  //               enableShare: true,
  //               showReload: true,
  //               initialTab: 1,
  //               matchesTab: "Schedule",
  //             },
  //           },
  //         ],
  //       };
  //       // navigation.navigate("LeagueTabs");
  //     } else if (parsedPath.includes("/playerRankings.do")) {
  //       dispatch(setSelectedLeague({ clubId: queryParams["clubId"] }));
  //       dispatch(setDeeplinkPath(undefined));
  //       dispatch(
  //         setSelectedSeries({ id: "All Series", seriesName: "All Series" })
  //       );

  //       return {
  //         routes: [
  //           previousScreen,
  //           {
  //             name: "LeagueTabs",
  //             params: {
  //               enableShare: true,
  //               showReload: true,
  //               initialTab: 3,
  //             },
  //           },
  //         ],
  //       };
  //       // navigation.navigate("LeagueTabs");
  //     } else if (parsedPath.includes("/viewTeams.do")) {
  //       dispatch(setSelectedLeague({ clubId: queryParams["clubId"] }));
  //       dispatch(setDeeplinkPath(undefined));
  //       dispatch(
  //         setSelectedSeries({ id: "All Series", seriesName: "All Series" })
  //       );

  //       return {
  //         routes: [
  //           previousScreen,
  //           {
  //             name: "LeagueTabs",
  //             params: {
  //               enableShare: true,
  //               showReload: true,
  //               initialTab: 4,
  //             },
  //           },
  //         ],
  //       };
  //       // navigation.navigate("LeagueTabs");
  //     } else if (parsedPath.includes("/viewAllLeagues.do")) {
  //       dispatch(setSelectedLeague({ clubId: queryParams["clubId"] }));
  //       dispatch(setDeeplinkPath(undefined));
  //       return {
  //         routes: [
  //           previousScreen,
  //           {
  //             name: "LeagueTabs",
  //             params: {
  //               enableShare: true,
  //               showReload: true,
  //               initialTab: 5,
  //             },
  //           },
  //         ],
  //       };
  //       // navigation.navigate("LeagueTabs");
  //     } else if (parsedPath.includes("/albums.do")) {
  //       dispatch(setSelectedLeague({ clubId: queryParams["clubId"] }));
  //       //  dispatch(setSelectedSeriesId(id:queryParams["league"]));
  //       dispatch(setDeeplinkPath(undefined));
  //       return {
  //         routes: [
  //           previousScreen,
  //           {
  //             name: "LeagueTabs",
  //             params: {
  //               enableShare: true,
  //               showReload: true,
  //               initialTab: 6,
  //             },
  //           },
  //         ],
  //       };
  //       // navigation.navigate("LeagueTabs");
  //     } else if (parsedPath.includes("/documents.do")) {
  //       dispatch(setSelectedLeague({ clubId: queryParams["clubId"] }));
  //       dispatch(setDeeplinkPath(undefined));
  //       return {
  //         routes: [
  //           previousScreen,
  //           {
  //             name: "LeagueTabs",
  //             params: {
  //               enableShare: true,
  //               showReload: true,
  //               initialTab: 7,
  //             },
  //           },
  //         ],
  //       };
  //       // navigation.navigate("LeagueTabs");
  //     } else if (parsedPath === "/maintabs/post-details") {
  //       return {
  //         routes: [
  //           previousScreen,
  //           {
  //             name: "PostDetailsScreen",
  //             params: {
  //               postId: queryParams["postId"],
  //             },
  //           },
  //         ],
  //       };
  //     } else if (parsedPath.includes("/viewScorecard.do")) {
  //       dispatch(clearScorecardData({}));
  //       dispatch(
  //         setSelectedMatch({
  //           clubId: queryParams["clubId"],
  //           matchId: queryParams["matchId"],
  //         })
  //       );

  // //       const scoreCardController = new ScoreCardController();

  //       return {
  //         routes: [
  //           previousScreen,
  //           {
  //             name: "ScoreCardScreen",
  //             params: {
  //               enableShare: true,
  //               showReload: true,
  //               showVideo: queryParams["isStream"] === "true",
  //               onPressRefresh: () => {
  //                 scoreCardController.refreshScorecard();
  //               },
  //             },
  //           },
  //         ],
  //       };
  //     } else if (parsedPath.includes("/info.do")) {
  //       // Navigate to ScoreCardScreen with INFO tab
  //       dispatch(clearScorecardData({}));
  //       dispatch(
  //         setSelectedMatch({
  //           clubId: queryParams["clubId"],
  //           matchId: queryParams["matchId"],
  //         })
  //       );

  //       const scoreCardController = new ScoreCardController();

  //       return {
  //         routes: [
  //           previousScreen,
  //           {
  //             name: "ScoreCardScreen",
  //             params: {
  //               enableShare: true,
  //               showReload: true,
  //               initialTab: 0,
  //               onPressRefresh: () => {
  //                 scoreCardController.refreshScorecard();
  //               },
  //             },
  //           },
  //         ],
  //       };
  //     } else if (
  //       parsedPath.includes("/fullScorecard.do") ||
  //       parsedPath.includes("/viewScorecardPrint.do")
  //     ) {
  //       dispatch(clearScorecardData({}));
  //       dispatch(
  //         setSelectedMatch({
  //           clubId: queryParams["clubId"],
  //           matchId: queryParams["matchId"],
  //         })
  //       );

  //       const scoreCardController = new ScoreCardController();

  //       return {
  //         routes: [
  //           previousScreen,
  //           {
  //             name: "ScoreCardScreen",
  //             params: {
  //               enableShare: true,
  //               showReload: true,
  //               initialTab: 3,
  //               onPressRefresh: () => {
  //                 scoreCardController.refreshScorecard();
  //               },
  //             },
  //           },
  //         ],
  //       };
  //     } else if (
  //       parsedPath.includes("/ballbyball.do") ||
  //       parsedPath.includes("/overbyoverscoreview.do")
  //     ) {
  //       dispatch(clearScorecardData({}));
  //       dispatch(
  //         setSelectedMatch({
  //           clubId: queryParams["clubId"],
  //           matchId: queryParams["matchId"],
  //         })
  //       );

  //       const scoreCardController = new ScoreCardController();

  //       return {
  //         routes: [
  //           previousScreen,
  //           {
  //             name: "ScoreCardScreen",
  //             params: {
  //               enableShare: true,
  //               showReload: true,
  //               initialTab: 2,
  //               onPressRefresh: () => {
  //                 scoreCardController.refreshScorecard();
  //               },
  //             },
  //           },
  //         ],
  //       };
  //     } else if (analyticsPaths.some((p) => parsedPath.includes(p))) {
  //       dispatch(clearScorecardData({}));
  //       dispatch(
  //         setSelectedMatch({
  //           clubId: queryParams["clubId"],
  //           matchId: queryParams["matchId"],
  //         })
  //       );

  //       const scoreCardController = new ScoreCardController();

  //       return {
  //         routes: [
  //           previousScreen,
  //           {
  //             name: "ScoreCardScreen",
  //             params: {
  //               enableShare: true,
  //               showReload: true,
  //               initialTab: 4,
  //               onPressRefresh: () => {
  //                 scoreCardController.refreshScorecard();
  //               },
  //             },
  //           },
  //         ],
  //       };
  //     } else if (
  //       parsedPath.includes("/viewLeague.do") ||
  //       parsedPath.includes("/series-list")
  //     ) {
  //       dispatch(setDeeplinkPath(undefined));
  //       const seriesId = queryParams["league"];
  //       const clubId = queryParams["clubId"];
  //       const seriesName = decodeURIComponent(queryParams["seriesName"]);

  //       const segments = pathWithoutQuery.split("/").filter(Boolean); // removes empty strings
  //       const encodedLeagueName = segments[0];
  //       const leagueName = decodeURIComponent(encodedLeagueName);

  //       dispatch(setSelectedLeague({ clubId, clubName: leagueName }));
  //       dispatch(
  //         setSelectedSeries({
  //           id: Number(seriesId),
  //           seriesName: seriesName,
  //         })
  //       );
  //       dispatch(
  //         setMatchesResultFilter({
  //           seriesId: Number(seriesId),
  //         })
  //       );

  //       dispatch(
  //         setLeagueTeamFilter({
  //           seriesId: {
  //             id: seriesId,
  //             value: seriesName,
  //           },
  //         })
  //       );

  //       return {
  //         routes: [
  //           previousScreen,
  //           {
  //             name: "LeagueSeriesTabs",
  //             params: {
  //               seriesId: Number(seriesId),
  //               fromDeepLink: true,
  //               initialTab: "Info",
  //             },
  //           },
  //         ],
  //       };
  //     } else if (parsedPath.includes("/viewLeagueResults.do")) {
  //       dispatch(setDeeplinkPath(undefined));
  //       const seriesId = queryParams["league"];
  //       const clubId = queryParams["clubId"];
  //       const seriesName = decodeURIComponent(queryParams["seriesName"]);

  //       const segments = pathWithoutQuery.split("/").filter(Boolean); // removes empty strings
  //       const encodedLeagueName = segments[0];
  //       const leagueName = decodeURIComponent(encodedLeagueName);

  //       dispatch(setSelectedLeague({ clubId, clubName: leagueName }));
  //       dispatch(
  //         setSelectedSeries({
  //           id: Number(seriesId),
  //           seriesName: seriesName,
  //         })
  //       );
  //       dispatch(
  //         setMatchesResultFilter({
  //           seriesId: Number(seriesId),
  //         })
  //       );

  //       dispatch(
  //         setLeagueTeamFilter({
  //           seriesId: {
  //             id: seriesId,
  //             value: seriesName,
  //           },
  //         })
  //       );

  //       return {
  //         routes: [
  //           previousScreen,
  //           {
  //             name: "LeagueSeriesTabs",
  //             params: {
  //               seriesId: Number(seriesId),
  //               fromDeepLink: true,
  //               initialTab: "Matches",
  //               matchesTab: "Results",
  //             },
  //           },
  //         ],
  //       };
  //     } else if (parsedPath.includes("/viewLeagueSchedule.do")) {
  //       dispatch(setDeeplinkPath(undefined));
  //       const seriesId = queryParams["league"];
  //       const clubId = queryParams["clubId"];
  //       const seriesName = decodeURIComponent(queryParams["seriesName"]);

  //       const segments = pathWithoutQuery.split("/").filter(Boolean); // removes empty strings
  //       const encodedLeagueName = segments[0];
  //       const leagueName = decodeURIComponent(encodedLeagueName);

  //       dispatch(setSelectedLeague({ clubId, clubName: leagueName }));
  //       dispatch(
  //         setSelectedSeries({
  //           id: Number(seriesId),
  //           seriesName: seriesName,
  //         })
  //       );
  //       dispatch(
  //         setMatchesResultFilter({
  //           seriesId: Number(seriesId),
  //         })
  //       );

  //       dispatch(
  //         setLeagueTeamFilter({
  //           seriesId: {
  //             id: seriesId,
  //             value: seriesName,
  //           },
  //         })
  //       );

  //       return {
  //         routes: [
  //           previousScreen,
  //           {
  //             name: "LeagueSeriesTabs",
  //             params: {
  //               seriesId: Number(seriesId),
  //               fromDeepLink: true,
  //               initialTab: "Matches",
  //               matchesTab: "Schedule",
  //             },
  //           },
  //         ],
  //       };
  //     } else if (parsedPath.includes("/viewLeaguePointstable.do")) {
  //       dispatch(setDeeplinkPath(undefined));
  //       const seriesId = queryParams["league"];
  //       const clubId = queryParams["clubId"];
  //       const seriesName = decodeURIComponent(queryParams["seriesName"]);

  //       const segments = pathWithoutQuery.split("/").filter(Boolean); // removes empty strings
  //       const encodedLeagueName = segments[0];
  //       const leagueName = decodeURIComponent(encodedLeagueName);

  //       dispatch(setSelectedLeague({ clubId, clubName: leagueName }));
  //       dispatch(
  //         setSelectedSeries({
  //           id: Number(seriesId),
  //           seriesName: seriesName,
  //         })
  //       );
  //       dispatch(
  //         setMatchesResultFilter({
  //           seriesId: Number(seriesId),
  //         })
  //       );

  //       dispatch(
  //         setLeagueTeamFilter({
  //           seriesId: {
  //             id: seriesId,
  //             value: seriesName,
  //           },
  //         })
  //       );

  //       return {
  //         routes: [
  //           previousScreen,
  //           {
  //             name: "LeagueSeriesTabs",
  //             params: {
  //               seriesId: Number(seriesId),
  //               fromDeepLink: true,
  //               initialTab: "Points Table",
  //             },
  //           },
  //         ],
  //       };
  //     } else if (parsedPath.includes("/viewLeagueBatting.do")) {
  //       dispatch(setDeeplinkPath(undefined));
  //       const seriesId = queryParams["league"];
  //       const clubId = queryParams["clubId"];
  //       const seriesName = decodeURIComponent(queryParams["seriesName"]);

  //       const segments = pathWithoutQuery.split("/").filter(Boolean); // removes empty strings
  //       const encodedLeagueName = segments[0];
  //       const leagueName = decodeURIComponent(encodedLeagueName);

  //       dispatch(setSelectedLeague({ clubId, clubName: leagueName }));
  //       dispatch(
  //         setSelectedSeries({
  //           id: Number(seriesId),
  //           seriesName: seriesName,
  //         })
  //       );
  //       dispatch(
  //         setMatchesResultFilter({
  //           seriesId: Number(seriesId),
  //         })
  //       );

  //       dispatch(
  //         setLeagueTeamFilter({
  //           seriesId: {
  //             id: seriesId,
  //             value: seriesName,
  //           },
  //         })
  //       );

  //       return {
  //         routes: [
  //           previousScreen,
  //           {
  //             name: "LeagueSeriesTabs",
  //             params: {
  //               seriesId: Number(seriesId),
  //               fromDeepLink: true,
  //               initialTab: "Player Stats",
  //             },
  //           },
  //         ],
  //       };
  //     } else if (parsedPath.includes("/viewLeaguePageTeams.do")) {
  //       dispatch(setDeeplinkPath(undefined));
  //       const seriesId = queryParams["league"];
  //       const clubId = queryParams["clubId"];
  //       const seriesName = decodeURIComponent(queryParams["seriesName"]);

  //       const segments = pathWithoutQuery.split("/").filter(Boolean); // removes empty strings
  //       const encodedLeagueName = segments[0];
  //       const leagueName = decodeURIComponent(encodedLeagueName);

  //       dispatch(setSelectedLeague({ clubId, clubName: leagueName }));
  //       dispatch(
  //         setSelectedSeries({
  //           id: Number(seriesId),
  //           seriesName: seriesName,
  //         })
  //       );
  //       dispatch(
  //         setMatchesResultFilter({
  //           seriesId: Number(seriesId),
  //         })
  //       );

  // //       dispatch(
  // //         setLeagueTeamFilter({
  // //           seriesId: {
  // //             id: seriesId,
  // //             value: seriesName,
  // //           },
  // //         })
  // //       );

  //       return {
  //         routes: [
  //           previousScreen,
  //           {
  //             name: "LeagueSeriesTabs",
  //             params: {
  //               seriesId: Number(seriesId),
  //               fromDeepLink: true,
  //             },
  //           },
  //         ],
  //       };
  //     } else if (parsedPath === "/viewTeam.do") {
  //       const seriesId = queryParams["seriesId"];
  //       const clubId = queryParams["clubId"];
  //       const teamId = queryParams["teamId"];
  //       dispatch(
  //         setSelectedSeries({
  //           id: Number(seriesId),
  //           seriesName: "",
  //         })
  //       );
  //       dispatch(setSelectedSeriesId(seriesId));
  //       dispatch(setSelectedClubId(clubId));
  //       dispatch(
  //         setSelectedLeague({
  //           clubId: clubId,
  //         } as any)
  //       );
  //       dispatch(setSelectedTeam(Number(teamId)));

  //       return {
  //         routes: [
  //           previousScreen,
  //           {
  //             name: "LeagueTeamTabs",
  //             params: {
  //               seriesId: Number(seriesId),
  //               fromDeepLink: true,
  //             },
  //           },
  //         ],
  //       };
  //     } else {
  //       const url = `https://cricclubs.com${path}`;
  //       redirectToBrowser(url);
  //     }

  // //     return null;
  // //   } catch (error) {
  // //     console.error("Error parsing deep link:", error);
  // //     return null;
  // //   }
  // // },
  }
}
