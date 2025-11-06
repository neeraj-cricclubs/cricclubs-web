import { RESOURCE_URL } from "../constants";

export const getLeagueLink = ({
  tabName,
  clubId,
  seriesId,
  matchTab,
  year,
  leagueName,
}: {
  tabName: string;
  clubId?: string | number;
  seriesId?: string | number;
  matchTab?: string;
  year?: any;
  leagueName?: string;
}) => {
  switch (tabName) {
    case "Home":
      return `${RESOURCE_URL}/${encodeURIComponent(
        leagueName ?? ""
      )}/home.do?&clubId=${clubId}`;
    case "Matches":
      switch (matchTab) {
        case "Results":
          return `${RESOURCE_URL}/${encodeURIComponent(
            leagueName ?? ""
          )}/listMatches.do?${
            seriesId && seriesId != "All Series" ? "&league=" + seriesId : ""
          }${
            year && year != "All Years" ? "&year=" + year : ""
          }&clubId=${clubId}`;
        case "Schedule":
          return `${RESOURCE_URL}/${encodeURIComponent(
            leagueName ?? ""
          )}/fixtures.do?${
            seriesId && seriesId != "All Series" ? "&league=" + seriesId : ""
          }${
            year && year != "All Years" ? "&year=" + year : ""
          }&clubId=${clubId}`;
        default:
          return "";
      }
    case "Point Table":
      return `${RESOURCE_URL}/${encodeURIComponent(
        leagueName ?? ""
      )}/viewPointstable.do?${
        seriesId && seriesId != "All Series" ? "&league=" + seriesId : ""
      }&clubId=${clubId}`;
    case "Player Stats":
      return `${RESOURCE_URL}/${encodeURIComponent(
        leagueName ?? ""
      )}/playerRankings.do?${
        seriesId && seriesId != "All Series" ? "&league=" + seriesId : ""
      }&clubId=${clubId}`;
    case "Team":
      return `${RESOURCE_URL}/${encodeURIComponent(
        leagueName ?? ""
      )}/viewTeams.do?${
        seriesId && seriesId != "All Series" ? "&league=" + seriesId : ""
      }${year && year != "All Years" ? "&year=" + year : ""}&clubId=${clubId}`;
    case "Series":
      return `${RESOURCE_URL}/${encodeURIComponent(
        leagueName ?? ""
      )}/viewAllLeagues.do?&clubId=${clubId}`;
    case "Albums":
      return `${RESOURCE_URL}/${encodeURIComponent(
        leagueName ?? ""
      )}/albums.do?&clubId=${clubId}`;
    case "Documents":
      return `${RESOURCE_URL}/${encodeURIComponent(
        leagueName ?? ""
      )}/documents.do?&clubId=${clubId}`;
    default:
      return "";
  }
};
