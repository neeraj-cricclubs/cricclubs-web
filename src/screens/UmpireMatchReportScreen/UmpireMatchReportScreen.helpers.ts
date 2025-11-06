import moment from "moment";
import { MatchInfo } from "../../interfaces/ScoreCardInterface";
import { getMatchType } from "../../utils/common";
import {
  UmpireMatchReportData,
  UmpireMatchReportValues,
} from "./UmpireMatchReportScreen.interface";

export const YesOrNoOptions = [
  { id: "1", value: "Yes" },
  { id: "2", value: "No" },
];

export const getMatchDetails = (data: UmpireMatchReportData) => {
  // old API data

  return [
    {
      title: data?.series ? "Series" : "Division",
      value: data?.series ?? data?.division ?? "-",
    },
    { title: "Venue", value: data?.venue ?? "-" },
    {
      title: "Scheduled Match Date",
      value: data?.matchDate ? data?.matchDate : "-",
    },
    {
      title: "Scheduled Match Time",
      value: data?.scheduleTime ? data?.scheduleTime : "-",
    },
    { title: "Home Team", value: data?.team1Name ?? "-" },
    {
      title: "Home Team Captain",
      value: data?.teamOneCaptain ?? "-",
    },
    { title: "Away Team", value: data?.team2Name ?? "-" },
    {
      title: "Away Team Captain",
      value: data?.teamTwoCaptain ?? "-",
    },
  ];

  // new API data

  // return [
  //   {
  //     title: data?.series?.name ? "Series" : "Division",
  //     value: data?.series?.name ?? data?.division?.name ?? "-",
  //   },
  //   { title: "Venue", value: data?.venue ?? "-" },
  //   {
  //     title: "Scheduled Match Date",
  //     value: data?.matchDate
  //       ? moment(data?.matchDate).format("DD/MM/YYYY")
  //       : "-",
  //   },
  //   {
  //     title: "Scheduled Match Time",
  //     value: data?.matchDate ? moment(data?.matchDate).format("hh:mm A") : "-",
  //   },
  //   { title: "Home Team", value: data?.teamAssessment?.homeTeam ?? "-" },
  //   {
  //     title: "Home Team Captain",
  //     value: data?.teamAssessment?.homeTeamCaptain ?? "-",
  //   },
  //   { title: "Away Team", value: data?.teamAssessment?.awayTeam ?? "-" },
  //   {
  //     title: "Away Team Captain",
  //     value: data?.teamAssessment?.awayTeamCaptain ?? "-",
  //   },
  // ];
};

export const getMatchOfficials = (data: UmpireMatchReportData) => {
  // old API data

  return [
    { title: "Umpire 1", value: data?.umpire1Name ?? "-" },
    { title: "Umpire 1 email", value: data?.umpire1Email ?? "-" },
    {
      title: "Umpire 2",
      value: data?.umpire2Name ?? "-",
    },
    {
      title: "Umpire 2 email",
      value: data?.umpire2Email ?? "-",
    },
    { title: "Scorer Name", value: data?.scorerName ?? "-" },
    {
      title: "Scorer Email",
      value: data?.scorerEmail ?? "-",
    },
  ];

  // new API data

  // return [
  //   { title: "Umpire 1", value: data?.umpireOne?.name ?? "-" },
  //   { title: "Umpire 1 email", value: data?.umpireOne?.email ?? "-" },
  //   {
  //     title: "Umpire 2",
  //     value: data?.umpireTwo?.name ?? "-",
  //   },
  //   {
  //     title: "Umpire 2 email",
  //     value: data?.umpireTwo?.email ?? "-",
  //   },
  //   { title: "Scorer Name", value: data?.scorerName ?? "-" },
  //   {
  //     title: "Scorer Email",
  //     value: data?.scorerEmail ?? "-",
  //   },
  // ];
};

export const getMatchSummary = (data: UmpireMatchReportData) => {
  // old API data

  return [
    {
      title: "Toss Won By",
      value: data?.tossWon ?? "-",
    },
    { title: "Match Type", value: getMatchType(data?.matchType) ?? "-" },
    {
      title: "Result",
      value: data?.result ?? "-",
    },
    {
      title: "Overs-1st innings",
      value: data?.teamOneOvers ?? "-",
    },
    {
      title: "Home Team Total Score",
      value: data?.teamOneTotal ?? "-",
    },
    {
      title: "Home Team Points",
      value: data?.teamOnePoints ?? "-",
    },
    {
      title: "Overs-2nd innings",
      value: data?.teamTwoOvers ?? "-",
    },
    {
      title: "Away Team Total Score",
      value: data?.teamTwoTotal ?? "-",
    },

    {
      title: "Away Team Points",
      value: data?.teamTwoPoints ?? "-",
    },
    {
      title: "DLS Used",
      value: data?.dlsUsed,
    },
    { title: "Overs Reduced", value: data?.oversReduced },
    {
      title: "Target Reduced",
      value: data?.revisedTarget,
    },
  ];

  // new API data

  // return [
  //   {
  //     title: "Toss Won By",
  //     value:
  //       getTeamDetails(data)?.find((item) => item?.id === data?.tossWon)
  //         ?.value ?? "-",
  //   },
  //   { title: "Match Type", value: data?.matchType ?? "-" },
  //   {
  //     title: "Result",
  //     value: data?.result ?? "-",
  //   },
  //   {
  //     title: "Home Team Points",
  //     value: data?.teamOne?.points ?? "-",
  //   },
  //   {
  //     title: "Away Team Points",
  //     value: data?.teamTwo?.points ?? "-",
  //   },
  //   {
  //     title: "DLS Used",
  //     value: data?.DL?.isDls === 1 ? "Yes" : "No",
  //   },
  //   { title: "Overs Reduced", value: data?.DL?.t2RevisedOvers ?? 0 },
  //   {
  //     title: "Target Reduced",
  //     value: data?.DL?.t2RevisedTarget ?? "N/A",
  //   },
  // ];
};

export const timeLabelsObj = {
  startTime: "Start Time",
  endTime: "End Time",
};

export const reportTypes = [
  { id: "1", value: "Report - Delayed Start (Captain)" },
  { id: "3", value: "Report - Over Rate Offence (Captain)" },
  { id: "5", value: "Report - Code of Conduct Violations" },
  { id: "7", value: "Report - Clothing & Equipment Violations" },
  { id: "9", value: "Report - Suspect Bowling Action" },
];

export const getTeamDetails = (data: UmpireMatchReportData) => {
  // old API data

  return [
    { id: data?.teamOne, value: data?.teamOneName },
    { id: data?.teamTwo, value: data?.teamTwoName },
  ];

  // new API data

  // return [
  //   { id: data?.teamOne?.id, value: data?.teamOne?.name },
  //   { id: data?.teamTwo?.id, value: data?.teamTwo?.name },
  // ];
};

export const getTeamPlayers = ({
  matchInfo,
  teamId,
}: {
  matchInfo: MatchInfo;
  teamId: string;
}) => {
  // old API data

  if (teamId && teamId !== "" && Number(teamId) === matchInfo?.teamOne)
    return [
      ...(matchInfo?.team1Players?.map((item) => ({
        id: item?.playerID,
        value: item?.playerName,
      })) ?? []),
      ...(matchInfo?.team1NonPlayingPlayers?.map((item) => ({
        id: item?.playerID,
        value: item?.playerName,
      })) ?? []),
    ];

  if (teamId && teamId !== "" && Number(teamId) === matchInfo?.teamTwo)
    return [
      ...(matchInfo?.team2Players?.map((item) => ({
        id: item?.playerID,
        value: item?.playerName,
      })) ?? []),
      ...(matchInfo?.team2NonPlayingPlayers?.map((item) => ({
        id: item?.playerID,
        value: item?.playerName,
      })) ?? []),
    ];

  // new API data

  // if (teamId && teamId !== "" && Number(teamId) === matchInfo?.teamOne)
  //   return [
  //     ...(matchInfo?.team1Players?.map((item) => ({
  //       id: encrypt(String(item?.playerID)),
  //       value: item?.playerName,
  //     })) ?? []),
  //     ...(matchInfo?.team1NonPlayingPlayers?.map((item) => ({
  //       id: encrypt(String(item?.playerID)),
  //       value: item?.playerName,
  //     })) ?? []),
  //   ];

  // if (teamId && teamId !== "" && Number(teamId) === matchInfo?.teamTwo)
  //   return [
  //     ...(matchInfo?.team2Players?.map((item) => ({
  //       id: encrypt(String(item?.playerID)),
  //       value: item?.playerName,
  //     })) ?? []),
  //     ...(matchInfo?.team2NonPlayingPlayers?.map((item) => ({
  //       id: encrypt(String(item?.playerID)),
  //       value: item?.playerName,
  //     })) ?? []),
  //   ];

  return [];
};

export const teamAndTeamCaptainRanking = [
  { id: "1", value: "Well Above Expectations" },
  { id: "2", value: "Above Expectations" },
  { id: "3", value: "Met Expectations" },
  { id: "4", value: "Below Expectations" },
  { id: "5", value: "Well Below Expectations" },
];

export const groundAssessmentRanking = [
  { id: "1", value: "Very Satisfied" },
  { id: "2", value: "Satisfied" },
  { id: "3", value: "Somewhat Satisfied" },
  { id: "4", value: "Not Satisfied" },
];

export const convertTime = (time: string) => moment(time).format("hh:mm a");

export const converToPayload = (input: UmpireMatchReportValues) => {
  // old

  return {
    asses: input?.team1AssessmentTeam,
    asses1: input?.team1AssessmentCaptain,
    asses2: input?.team2AssessmentTeam,
    asses3: input?.team2AssessmentCaptain,
    asses4: input?.pitchCreaseMarking,
    asses5: input?.outerCircleMarking,
    asses6: input?.boundaryMarking,
    asses7: input?.sightScreenSatisfaction,
    asses8: null,
    asses9: null,
    asses10: null,
    asses11: null,
    asses12: null,
    asses13: null,

    otherMatters: input?.otherMatters,
    docLinks: input?.docLinks,
    groundCondition: input?.groundCondition,

    innings1: {
      values1:
        input?.innings1StartTime && input?.innings1StartTime !== ""
          ? convertTime(input?.innings1StartTime)
          : null,
      values2:
        input?.innings1EndTime && input?.innings1EndTime !== ""
          ? convertTime(input?.innings1EndTime)
          : null,
    },
    innings2: {
      values1:
        input?.innings2StartTime && input?.innings2StartTime !== ""
          ? convertTime(input?.innings2StartTime)
          : null,
      values2:
        input?.innings2EndTime && input?.innings2EndTime !== ""
          ? convertTime(input?.innings2EndTime)
          : null,
    },

    interval1: [
      {
        values1:
          input?.innings1Interval1StartTime &&
          input?.innings1Interval1StartTime !== ""
            ? convertTime(input?.innings1Interval1StartTime)
            : null,
        values2:
          input?.innings1Interval1EndTime &&
          input?.innings1Interval1EndTime !== ""
            ? convertTime(input?.innings1Interval1EndTime)
            : null,
      },
      {
        values1:
          input?.innings1Interval2StartTime &&
          input?.innings1Interval2StartTime !== ""
            ? convertTime(input?.innings1Interval2StartTime)
            : null,
        values2:
          input?.innings1Interval2EndTime &&
          input?.innings1Interval2EndTime !== ""
            ? convertTime(input?.innings1Interval2EndTime)
            : null,
      },
      {
        values1:
          input?.innings1Interval3StartTime &&
          input?.innings1Interval3StartTime !== ""
            ? convertTime(input?.innings1Interval3StartTime)
            : null,
        values2:
          input?.innings1Interval3EndTime &&
          input?.innings1Interval3EndTime !== ""
            ? convertTime(input?.innings1Interval3EndTime)
            : null,
      },
    ],
    interval2: [
      {
        values1:
          input?.innings2Interval1StartTime &&
          input?.innings2Interval1StartTime !== ""
            ? convertTime(input?.innings2Interval1StartTime)
            : null,
        values2:
          input?.innings2Interval1EndTime &&
          input?.innings2Interval1EndTime !== ""
            ? convertTime(input?.innings2Interval1EndTime)
            : null,
      },
      {
        values1:
          input?.innings2Interval2StartTime &&
          input?.innings2Interval2StartTime !== ""
            ? convertTime(input?.innings2Interval2StartTime)
            : null,
        values2:
          input?.innings2Interval2EndTime &&
          input?.innings2Interval2EndTime !== ""
            ? convertTime(input?.innings2Interval2EndTime)
            : null,
      },
      {
        values1:
          input?.innings2Interval3StartTime &&
          input?.innings2Interval3StartTime !== ""
            ? convertTime(input?.innings2Interval3StartTime)
            : null,
        values2:
          input?.innings2Interval3EndTime &&
          input?.innings2Interval3EndTime !== ""
            ? convertTime(input?.innings2Interval3EndTime)
            : null,
      },
    ],

    Allowances1: input?.innings1Allowances?.map((item) => ({
      values1: item,
    })),
    Allowances2: input?.innings2Allowances?.map((item) => ({
      values1: item,
    })),

    interrupt1: input?.innings1Interruptions?.map((item) => ({
      values1:
        item?.startTime && item?.startTime !== ""
          ? convertTime(item.startTime)
          : null,
      values2:
        item?.endTime && item?.endTime !== ""
          ? convertTime(item.endTime)
          : null,
    })),

    interrupt2: input?.innings2Interruptions?.map((item) => ({
      values1:
        item?.startTime && item?.startTime !== ""
          ? convertTime(item.startTime)
          : null,
      values2:
        item?.endTime && item?.endTime !== ""
          ? convertTime(item.endTime)
          : null,
    })),

    anyOtherComments: null,
    incidents:
      input?.incidents?.length > 0
        ? input?.incidents.map((incident) => ({
            incidentType: incident.incidentType,
            desc: incident.description,
            name: incident.playerId,
            team: incident.teamId,
            time:
              incident.time && incident.time !== ""
                ? convertTime(incident.time)
                : null,
            offence: incident.offence,
            over: `${incident.over}.${incident.ball}`,
          }))
        : [],
  };

  // new

  // return {
  //   teamAssessment: {
  //     homeTeam: input?.team1AssessmentTeam,
  //     homeTeamCaptain: input?.team1AssessmentCaptain,
  //     awayTeam: input?.team2AssessmentTeam,
  //     awayTeamCaptain: input?.team2AssessmentCaptain,
  //   },
  //   groundAssessment: {
  //     pitchCreaseMarking: input?.pitchCreaseMarking,
  //     outerCircleMarking: input?.outerCircleMarking,
  //     boundaryMarking: input?.boundaryMarking,
  //     sightScreenSatisfaction: input?.sightScreenSatisfaction,
  //   },
  //   innings1: {
  //     startTime: input?.innings1StartTime,
  //     endTime: input?.innings1EndTime,
  //   },
  //   innings2: {
  //     startTime: input?.innings2StartTime,
  //     endTime: input?.innings2EndTime,
  //   },
  //   interrupt1: input?.innings1Interruptions,
  //   interrupt2: input?.innings2Interruptions,
  //   interval1: [
  //     {
  //       startTime: input?.innings1Interval1StartTime,
  //       endTime: input?.innings1Interval1EndTime,
  //     },
  //     {
  //       startTime: input?.innings1Interval2StartTime,
  //       endTime: input?.innings1Interval2EndTime,
  //     },
  //     {
  //       startTime: input?.innings1Interval3StartTime,
  //       endTime: input?.innings1Interval3EndTime,
  //     },
  //   ],
  //   interval2: [
  //     {
  //       startTime: input?.innings2Interval1StartTime,
  //       endTime: input?.innings2Interval1EndTime,
  //     },
  //     {
  //       startTime: input?.innings2Interval2StartTime,
  //       endTime: input?.innings2Interval2EndTime,
  //     },
  //     {
  //       startTime: input?.innings2Interval3StartTime,
  //       endTime: input?.innings2Interval3EndTime,
  //     },
  //   ],
  //   groundCondition: input?.groundCondition,
  //   otherMatters: input?.otherMatters,
  //   docLinks: input?.docLinks?.map((item) => item?.docFilePath),
  //   allowances1: input?.innings1Allowances, // Example value
  //   allowances2: input?.innings2Allowances, // Example value
  //   incidents:
  //     input?.incidents?.length > 0
  //       ? input?.incidents.map((incident) => ({
  //           description: incident.description,
  //           incidentType: incident.incidentType,
  //           playerId: incident.playerId,
  //           offence: incident.offence,
  //           over: incident.over,
  //           teamId: incident.teamId,
  //           time: incident.time,
  //         }))
  //       : [],
  // };
};

export const formatTime = (time: string) =>
  time
    ? moment(time, ["h:mm A", "HH:mm", moment.ISO_8601]).local().format()
    : "";

export const transformData = (data: UmpireMatchReportData) => {
  return {
    innings1StartTime: formatTime(data?.innings1?.values1),
    innings1EndTime: formatTime(data?.innings1?.values2),
    innings1Interval1StartTime: formatTime(data?.interval1?.[0]?.values1),
    innings1Interval1EndTime: formatTime(data?.interval1?.[0]?.values2),
    innings1Interval2StartTime: formatTime(data?.interval1?.[1]?.values1),
    innings1Interval2EndTime: formatTime(data?.interval1?.[1]?.values2),
    innings1Interval3StartTime: formatTime(data?.interval1?.[2]?.values1),
    innings1Interval3EndTime: formatTime(data?.interval1?.[2]?.values2),
    innings1Interruptions: data?.interrupt1?.map((item) => ({
      startTime: formatTime(item.values1),
      endTime: formatTime(item.values2),
    })) || [{ startTime: "", endTime: "" }],
    innings1Allowances: data?.allowances1?.map((item) => item.values1) || [""],
    innings2Interruptions: data?.interrupt2?.map((item) => ({
      startTime: formatTime(item.values1),
      endTime: formatTime(item.values2),
    })) || [{ startTime: "", endTime: "" }],
    innings2Allowances: data?.allowances2?.map((item) => item.values1) || [""],
    innings2StartTime: formatTime(data?.innings2?.values1),
    innings2EndTime: formatTime(data?.innings2?.values2),
    innings2Interval1StartTime: formatTime(data?.interval2?.[0]?.values1),
    innings2Interval1EndTime: formatTime(data?.interval2?.[0]?.values2),
    innings2Interval2StartTime: formatTime(data?.interval2?.[1]?.values1),
    innings2Interval2EndTime: formatTime(data?.interval2?.[1]?.values2),
    innings2Interval3StartTime: formatTime(data?.interval2?.[2]?.values1),
    innings2Interval3EndTime: formatTime(data?.interval2?.[2]?.values2),
    incidents: data?.incidents
      ? data?.incidents?.map((incident: any) => ({
          report: "",
          teamId: Number(incident.team) || "",
          description: incident.desc || "",
          incidentType: incident.incidentType || "",
          playerId: Number(incident.name) || "",
          offence: incident.offence || "",
          over: getValueBeforeDecimal(incident.over) || "",
          time: formatTime(incident.time),
          ball: getValueAfterDecimal(incident.over) || "",
        }))
      : [
          {
            report: "",
            teamId: "",
            description: "",
            incidentType: "",
            playerId: "",
            offence: "",
            over: "",
            time: "",
            ball: "",
          },
        ],
    team1AssessmentTeam: data?.asses || "",
    team1AssessmentCaptain: data?.asses1 || "",
    team2AssessmentTeam: data?.asses2 || "",
    team2AssessmentCaptain: data?.asses3 || "",
    pitchCreaseMarking: data?.asses4 || "",
    outerCircleMarking: data?.asses5 || "",
    boundaryMarking: data?.asses6 || "",
    sightScreenSatisfaction: data?.asses7 || "",
    groundCondition: data?.groundCondition || "",
    otherMatters: data?.otherMatters || "",
    docLinks: data?.docLinks?.map((item) => item ?? "") || [],
  };
};

export const formInitialValues = {
  innings1StartTime: "",
  innings1EndTime: "",
  innings1Interval1StartTime: "",
  innings1Interval1EndTime: "",
  innings1Interval2StartTime: "",
  innings1Interval2EndTime: "",
  innings1Interval3StartTime: "",
  innings1Interval3EndTime: "",
  innings1Interruptions: [{ startTime: "", endTime: "" }],
  innings1Allowances: [""],
  innings2Interruptions: [{ startTime: "", endTime: "" }],
  innings2Allowances: [""],
  innings2StartTime: "",
  innings2EndTime: "",
  innings2Interval1StartTime: "",
  innings2Interval1EndTime: "",
  innings2Interval2StartTime: "",
  innings2Interval2EndTime: "",
  innings2Interval3StartTime: "",
  innings2Interval3EndTime: "",
  incidents: [
    {
      report: "",
      teamId: "",
      description: "",
      incidentType: "",
      playerId: "",
      offence: "",
      over: "",
      time: "",
      ball: "",
    },
  ],
  team1AssessmentTeam: "",
  team1AssessmentCaptain: "",
  team2AssessmentTeam: "",
  team2AssessmentCaptain: "",
  pitchCreaseMarking: "",
  outerCircleMarking: "",
  boundaryMarking: "",
  sightScreenSatisfaction: "",
  groundCondition: "",
  otherMatters: "",
  docLinks: [],
};

const getValueBeforeDecimal = (str: string) => {
  // Check if the number contains a decimal point
  if (str.includes(".")) {
    return str.split(".")[0]; // Return the value before the decimal
  } else {
    return str; // Return the string itself if no decimal part exists
  }
};

const getValueAfterDecimal = (str: string) => {
  // Check if the number contains a decimal point
  if (str.includes(".")) {
    return str.split(".")[1]; // Return the value before the decimal
  } else {
    return str; // Return the string itself if no decimal part exists
  }
};
