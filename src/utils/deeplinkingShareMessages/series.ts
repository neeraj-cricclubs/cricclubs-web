import { decode } from "html-entities";
import { RESOURCE_URL } from "../constants";
import {
  ALBUMS,
  INFO,
  MATCHES,
  PLAYER_STATS,
  POINT_TABLE,
  TEAMS,
} from "../strings";

export const getSeriesMessage = ({
  link,
  teamName,
  leagueName,
  seriesName,
  selectedTab,
  customClubName,
  matchsActiveTab,
}: {
  link: string;
  leagueName: string;
  seriesName: string;
  selectedTab: string;
  teamName?: string;
  customClubName?: string;
  matchsActiveTab?: string;
}) => {
  switch (selectedTab) {
    case INFO:
      return `Get complete details about the ${decode(seriesName)} of ${decode(
        leagueName
      )} — teams, venues, and fixtures on ${
        customClubName !== "" ? customClubName : "CricClubs"
      } at \n ${link}`;
    case MATCHES:
      switch (matchsActiveTab) {
        case "Results":
          return `Check out the latest match results of team ${teamName} from the ${decode(
            seriesName
          )} series of ${decode(leagueName)} on ${
            customClubName !== "" ? customClubName : "CricClubs"
          } here: \n ${link}`;
        case "Schedule":
          return `Don't miss a game! View the full schedule of team ${teamName} of the ${decode(
            seriesName
          )} series of ${decode(leagueName)} on ${
            customClubName !== "" ? customClubName : "CricClubs"
          } here: \n ${link}`;
        default:
          return ``;
      }
    case POINT_TABLE:
      return `Track the live points table and see where your favorite team stands in the ${decode(
        seriesName
      )} series of ${decode(leagueName)} on ${
        customClubName !== "" ? customClubName : "CricClubs"
      }: \n ${link}`;
    case PLAYER_STATS:
      return `Discover the top performers and key stats from the ${decode(
        seriesName
      )} series of ${decode(leagueName)} on ${
        customClubName !== "" ? customClubName : "CricClubs"
      }: \n ${link}`;
    case TEAMS:
      return `Meet the teams competing in the ${decode(
        seriesName
      )} series of ${decode(leagueName)} on ${
        customClubName !== "" ? customClubName : "CricClubs"
      }. Explore team pages here: \n ${link}`;
    case ALBUMS:
      return `Relive the best moments from the ${decode(
        seriesName
      )} series of ${decode(leagueName)} with photos and highlights on ${
        customClubName !== "" ? customClubName : "CricClubs"
      }: \n ${link}`;
    default:
      return "";
  }
};

export const getSeriesLink = ({
  selectedTab,
  clubId,
  seriesId,
  leagueName,
  matchsActiveTab,
}: {
  selectedTab: string;
  clubId?: string | number;
  seriesId?: string | number;
  leagueName?: string;
  matchsActiveTab?: string;
}) => {
  switch (selectedTab) {
    case INFO:
      return `${RESOURCE_URL}/${encodeURIComponent(
        leagueName ?? ""
      )}/viewLeague.do?league=${seriesId}&clubId=${clubId}`;
    case MATCHES:
      switch (matchsActiveTab) {
        case "Results":
          return `${RESOURCE_URL}/${encodeURIComponent(
            leagueName ?? ""
          )}/viewLeagueResults.do?league=${seriesId}&clubId=${clubId}`;
        case "Schedule":
          return `${RESOURCE_URL}/${encodeURIComponent(
            leagueName ?? ""
          )}/viewLeagueSchedule.do?league=${seriesId}&clubId=${clubId}`;
        default:
          return "";
      }
    case POINT_TABLE:
      return `${RESOURCE_URL}/${encodeURIComponent(
        leagueName ?? ""
      )}/viewLeaguePointstable.do?league=${seriesId}&clubId=${clubId}`;
    case PLAYER_STATS:
      return `${RESOURCE_URL}/${encodeURIComponent(
        leagueName ?? ""
      )}/viewLeagueBatting.do?league=${seriesId}&clubId=${clubId}`;
    case TEAMS:
      return `${RESOURCE_URL}/${encodeURIComponent(
        leagueName ?? ""
      )}/viewLeaguePageTeams.do?league=${seriesId}&clubId=${clubId}`;
    case ALBUMS:
      return `${RESOURCE_URL}/${encodeURIComponent(
        leagueName ?? ""
      )}/viewLeagueSchedule.do?league=${seriesId}&clubId=${clubId}`;
    default:
      return "";
  }
};
