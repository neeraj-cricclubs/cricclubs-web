// src/utils/actionSheetUtils.ts

import { NavigationProp } from "@react-navigation/native";
import { decode } from "html-entities";
import { Share } from "react-native";
import { AppStackParamList } from "../routes/AppStack";
import { handleShare } from "./common";
import { RESOURCE_URL } from "./constants";
import { customClubName, hideChat } from "./customAppUtils";
import { getLeagueLink } from "./deeplinkingShareMessages/league";
import {
  getSeriesLink,
  getSeriesMessage,
} from "./deeplinkingShareMessages/series";
import { getTeamsMessage } from "./deeplinkingShareMessages/teams";
import { getStoredValueForKey } from "./LocalStorage";
import { AUTH } from "./strings";

interface ShareActionSheetParams {
  navigation: NavigationProp<AppStackParamList>;
  clubId?: string | number;
  seriesId?: string | number;
  teamId?: string | number;
  playerId?: string | number;
  t: (key: string) => string;
  type: "league" | "series" | "team" | "userProfile";
  seriesName?: string;
  onPressAction?: () => void;
  tab?: number;
  leagueName?: string;
  customMessage?: string;
  selectedTab?: string;
  matchsActiveTab?: string;
  teamName?: string;
  logoFilePath?: any;
  tabName?: string;
  year?: any;
  matchTab?: string;
}

export const getShareActionSheetItems = ({
  navigation,
  clubId,
  seriesId,
  teamId,
  playerId,
  t,
  type,
  leagueName,
  seriesName,
  onPressAction,
  customMessage,
  tabName,
  tab,
  selectedTab,
  matchsActiveTab,
  teamName,
  logoFilePath,
  year,
  matchTab,
}: ShareActionSheetParams) => {
  let link = "";
  let title = "";

  const auth = getStoredValueForKey(AUTH);

  switch (type) {
    case "league":
      link = getLeagueLink({
        tabName: tabName ?? "",
        clubId,
        matchTab,
        seriesId,
        year,
        leagueName,
      });
      title = `Hey, check this out on the ${
        customClubName !== "" ? customClubName : "CricClubs"
      } app. It's interesting.`;
      break;
    case "series":
      link = getSeriesLink({
        selectedTab: selectedTab ?? "",
        clubId,
        leagueName,
        seriesId,
        matchsActiveTab,
      });
      title = getSeriesMessage({
        selectedTab: selectedTab ?? "",
        leagueName: leagueName ?? "",
        link,
        seriesName: seriesName ?? "",
        customClubName,
        matchsActiveTab,
        teamName,
      });
      break;
    case "team":
      // link = `${RESOURCE_URL}/viewTeam.do?teamId=${teamId}&seriesId=${seriesId}&clubId=${clubId}`;
      link =
        selectedTab === "Players"
          ? `${RESOURCE_URL}/viewTeam.do?&teamId=${teamId}&league=${seriesId}&clubId=${clubId}`
          : selectedTab === "Matches"
          ? `${RESOURCE_URL}/teamSchedule.do?$&teamId=${teamId}&league=${seriesId}&clubId=${clubId}`
          : selectedTab === "Points Table"
          ? `${RESOURCE_URL}/viewLeaguePointstable.do?&teamId=${teamId}&league=${seriesId}&clubId=${clubId}`
          : selectedTab === "Player Stats"
          ? `${RESOURCE_URL}/teamBatting.do?&teamId=${teamId}&league=${seriesId}&clubId=${clubId}`
          : selectedTab === "Albums"
          ? `${RESOURCE_URL}/teamResults.do?&teamId=${teamId}&league=${seriesId}&clubId=${clubId}`
          : "";
      break;
    case "userProfile":
      link = `${RESOURCE_URL}/viewPlayer.do?playerId=${playerId}&clubId=${clubId}${
        tab !== undefined ? `&tab=${tab}` : ""
      }`;
      break;
    default:
      link = `${RESOURCE_URL}/home.do?clubId=${clubId}`;
      title = `Hey, check this out on the ${
        customClubName !== "" ? customClubName : "CricClubs"
      } app. It's interesting.`;
      break;
  }

  const getTitle = () => {
    if (tabName == "Home") {
      return `Explore everything happening in ${decode(leagueName ?? "")} on ${
        customClubName !== "" ? customClubName : "CricClubs"
      } — from stats to news.`;
    } else if (tabName == "Matches") {
      return `Check out the latest match results from the ${
        seriesName && seriesName != "All Series"
          ? seriesName + " series of"
          : ""
      }  ${decode(leagueName ?? "")} on ${
        customClubName !== "" ? customClubName : "CricClubs"
      } here:`;
    } else if (tabName == "Point Table") {
      return `Track the live points table and see where your favorite team stands in the ${
        seriesName && seriesName != "All Series"
          ? seriesName + " series of"
          : ""
      }  ${decode(leagueName ?? "")} on ${
        customClubName !== "" ? customClubName : "CricClubs"
      } here:`;
    } else if (tabName == "Player Stats") {
      return `Discover the top performers and key stats from the ${
        seriesName && seriesName != "All Series"
          ? seriesName + " series of"
          : ""
      } ${decode(leagueName ?? "")} on ${
        customClubName !== "" ? customClubName : "CricClubs"
      }:`;
    } else if (tabName == "Team") {
      return `Meet the teams competing in the ${
        seriesName && seriesName != "All Series"
          ? seriesName + " series of"
          : ""
      }f ${decode(leagueName ?? "")} on ${
        customClubName !== "" ? customClubName : "CricClubs"
      }.Explore team pages here:`;
    } else if (tabName == "Series") {
      return ` View all ongoing and past series under the ${decode(
        leagueName ?? ""
      )} on ${customClubName !== "" ? customClubName : "CricClubs"} at`;
    } else if (tabName == "Albums") {
      return `Relive the best moments from the ${decode(
        leagueName ?? ""
      )} with photos and highlights on ${
        customClubName !== "" ? customClubName : "CricClubs"
      }:`;
    } else if (tabName == "Documents") {
      return `Access important league documents, rules, and guidelines for ${decode(
        leagueName ?? ""
      )} on ${customClubName !== "" ? customClubName : "CricClubs"}:`;
    } else {
      return ``;
    }
  };

  const defaultItems = [
    auth &&
      !hideChat && {
        title: t("SHARE_USING_CHAT"),
        action: () => {
          onPressAction?.();
          navigation.navigate("ShareWithScreen", {
            selectedMessages: [
              {
                msgType: "TEXT",
                text: link,
              },
            ],
            shareExternally: true,
          });
        },
        imageSource: "",
      },
    {
      title: t("SHARE_EXTERNALLY"),
      action: () => {
        onPressAction?.();
        setTimeout(() => {
          if (type === "league") {
            handleShare({
              title: getTitle(),
              link,
            });
          } else if (type === "team") {
            handleShare({
              title: getTeamsMessage({
                tab: selectedTab as string,
                customClubName,
                leagueName: leagueName ?? "",
                seriesName: seriesName ?? "",
                teamName: teamName ?? "",
              }),
              link,
            });
          } else if (type === "series") {
            Share.share({
              message: `${title}`,
            })
              .then((result) => console.log(result))
              .catch((error) => console.log(error));
          } else {
            handleShare({
              title: customMessage ?? title,
              link,
            });
          }
        }, 500);
      },
      imageSource: "",
    },
  ];

  return defaultItems.filter(Boolean);
};
