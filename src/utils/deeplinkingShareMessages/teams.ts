export const getTeamsMessage = ({
  tab,
  teamName,
  customClubName,
  seriesName,
  leagueName,
}: {
  tab: string;
  teamName: string;
  seriesName: string;
  leagueName: string;
  customClubName: string;
}) => {
  if (tab === "Players") {
    return `Track live points table and see where your favorite teams stand in the ${seriesName} series of ${leagueName} on CricClubs.`;
  } else if (tab === "Matches") {
    return `Check how ${teamName} has performed in recent matches in the ${seriesName} series of ${leagueName} on CricClubs. View all results:`;
  } else if (tab === "Schedule") {
    return `Find out when ${teamName} plays next in the ${seriesName} series of ${leagueName} on CricClubs. Check the schedule:`;
  } else if (tab === "Points Table") {
    return `See where the ${teamName} ranks on the points table of the ${seriesName} series of ${leagueName} on CricClubs.`;
  } else if (tab === "Player Stats") {
    return `Dive into detailed player stats and performances for ${teamName} in the ${seriesName} series of ${leagueName} on CricClubs.`;
  } else if (tab === "Albums") {
    return `Go behind the scenes with exclusive photos and moments from ${teamName} in the ${seriesName} series of ${leagueName} on CricClubs.`;
  } else {
    return `Hey, check this out on the ${
      customClubName !== "" ? customClubName : "CricClubs"
    } app. It's interesting.`;
  }
};
