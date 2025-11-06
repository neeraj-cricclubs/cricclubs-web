import moment from "moment";
import {
  ConvertedPayload,
  SeriesDetails,
  SeriesDetailsApiResponse,
} from "./ManageSeriesScreen.interface";

export const ballTypesData = [
  { id: "Hard Tennis Ball", value: "Hard Tennis Ball" },
  { id: "Leather Ball", value: "Leather Ball" },
  { id: "Taped Ball", value: "Taped Ball" },
  { id: "Soft Ball", value: "Soft Ball" },
  { id: "Other", value: "Other" },
];

export const seriesFormatData = [
  { id: "Twenty20", value: "Twenty20" },
  { id: "Test", value: "Test Match" },
  { id: "One Day", value: "One Day" },
  { id: "Ten10", value: "Ten10" },
  { id: "Pair Cricket", value: "Pair Cricket" },
  { id: "100 Ball", value: "100 Ball" },
  { id: "2X Innings", value: "2X Innings" },
  { id: "Multi-day", value: "Multi-day" },
];

export const powerPlaySectionsLabels: { [key: string]: string } = {
  from: "From",
  to: "TO",
};

export const rankingOrder = [
  { id: "nrr", value: "NRR" },
  { id: "points", value: "Most Point" },
  { id: "wins", value: "No of wins" },
  { id: "winpercent", value: "Win percentage" },
  { id: "H2H", value: "Head to Head" },
];

export const convertPayload = (input: SeriesDetails): ConvertedPayload => {
  const {
    abandonedPoints,
    ballType,
    bonusPoints,
    description,
    groups,
    lostPoints,
    maxOvers,
    maximumPlayers,
    name,
    powerPlay,
    powerPlaySections,
    rankingOrder,
    seriesType,
    startDate,
    tags,
    teamLimit,
    tiePoints,
    winPoints,
    pairOvers,
    startScore,
    strikeChange,
    teamRunsGain,
    teamRunsLost,
    sqaudSize,
  } = input;

  return {
    seriesName: name,
    name,
    startDate,
    groups: parseInt(groups, 10),
    ballType,
    maximumPlayers: parseInt(maximumPlayers, 10),
    format: seriesType,
    teamLimit:
      sqaudSize === "1"
        ? { hasLimit: false }
        : {
          hasLimit: true,
          count: parseInt(teamLimit, 10),
        },
    seriesType,
    startScore: "",
    teamRunsLost: "",
    teamRunsGain: "",
    strikeChange: 0,
    maxOvers: parseInt(maxOvers, 10),
    winPoints: parseInt(winPoints, 10),
    lostPoints: parseInt(lostPoints, 10),
    tiePoints: parseInt(tiePoints, 10),
    abandonedPoints: parseInt(abandonedPoints, 10),
    bonusPoints: parseInt(bonusPoints, 10),
    description: description,
    tags: tags.length > 0 ? tags : [],
    rankingOrder: rankingOrder.map((item) => item.id).join(","),
    powerPlay: powerPlay
      ? powerPlaySections
        .filter((section) => section.from && section.to)
        .map((section) => ({
          from: parseInt(section.from, 10),
          to: parseInt(section.to, 10),
        }))
      : [],
    logo: "", // Default valu
    lang: "en", // Default value
    pairOvers: Number(pairOvers) == 0 ? "" : Number(pairOvers),
    startScore: Number(startScore) == 0 ? "" : Number(startScore),
    strikeChange: strikeChange ? 1 : 0,
    teamRunsGain: Number(teamRunsGain) == 0 ? "" : Number(teamRunsGain),
    teamRunsLost: Number(teamRunsLost) == 0 ? "" : Number(teamRunsLost),
  };
};

export const formInitialValues = {
  name: "",
  startDate: `${moment().format('YYYY-MM-DD')}T00:00:00Z`,
  groups: "1",
  ballType: "Hard Tennis Ball",
  maximumPlayers: "11",
  teamLimit: "11",
  seriesType: "Twenty20",
  maxOvers: "20",
  powerPlay: false,
  sqaudSize: "1",
  powerPlaySections: [{ from: "", to: "" }],
  winPoints: "2",
  lostPoints: "0",
  abandonedPoints: "1",
  tiePoints: "1",
  bonusPoints: "0",
  rankingOrder,
  description: "",
  tags: [],
  pairOvers: "0",
  startScore: "0",
  teamRunsLost: "0",
  teamRunsGain: "0",
  strikeChange: false,
};

export const mapApiToFormValues = (apiData: SeriesDetailsApiResponse) => {
  const rankingOrderMapping = {
    nrr: "NRR",
    points: "Most Point",
    wins: "No of wins",
    winpercent: "Win percentage",
    H2H: "Head to Head",
  };

  return {
    name: apiData.name || "",
    startDate: apiData.startDate || undefined,
    groups: apiData.groups?.toString() || "1",
    ballType: apiData.ballType || "Hard Tennis Ball",
    maximumPlayers: apiData.maxPlayers?.toString() || "11",
    teamLimit:
      apiData.squadSize === 0 ? "11" : apiData.squadSize?.toString() || "11",
    seriesType: apiData.format || "Twenty20",
    maxOvers: apiData.maxOvers?.toString() || "20",
    powerPlay: apiData.powerPlay?.length > 0,
    sqaudSize: apiData.squadSize === 0 ? "1" : "2",
    powerPlaySections:
      apiData.powerPlay?.length === 0
        ? [{ from: "", to: "" }]
        : apiData.powerPlay?.map(({ from, to, id }) => ({
          from: from?.toString() || "",
          to: to?.toString() || "",
          id: id,
        })) || [{ from: "", to: "" }],
    winPoints: apiData.points?.win?.toString() || "2",
    lostPoints: apiData.points?.lost?.toString() || "0",
    abandonedPoints: apiData.points?.abandoned?.toString() || "1",
    tiePoints: apiData.points?.tie?.toString() || "1",
    bonusPoints: apiData.points?.bonus?.toString() || "0",
    rankingOrder:
      apiData.rankingOrder
        ?.split(",")
        ?.map((key) => ({ id: key, value: rankingOrderMapping[key] || key })) ||
      [],
    description: apiData.description || "",
    tags: apiData.tags || [],
    pairOvers: apiData?.pairCricket?.overs
      ? String(apiData?.pairCricket?.overs)
      : "0",
    startScore: apiData?.pairCricket?.startScore
      ? String(apiData?.pairCricket?.startScore)
      : "0",
    teamRunsLost: apiData?.pairCricket?.teamRunsLost
      ? String(apiData?.pairCricket?.teamRunsLost)
      : "0",
    teamRunsGain: apiData?.pairCricket?.teamRunsGain
      ? String(apiData?.pairCricket?.teamRunsGain)
      : "0",
    strikeChange: apiData?.pairCricket?.strikeChange === 1,
  };
};
