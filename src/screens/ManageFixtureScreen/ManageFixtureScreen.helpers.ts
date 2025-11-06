import moment from "moment";
import { FixtureList } from "../../interfaces/LeaguesInterface";
import { encrypt } from "../../utils/common";
import {
  ELIMINATOR,
  FINAL,
  LEAGUE,
  PLAYER,
  PRACTICE,
  QUALIFIER,
  QUARTER_FINAL,
  SEMI_FINAL,
  SUPER_LEAGUE,
  TEAM,
  THIRD_POSITION,
  UMPIRE,
} from "../../utils/strings";
import { MatchDetails } from "./ManageFixtureScreen.interface";

export const matchTypesData = [
  { id: "final", value: FINAL },
  { id: "semi final", value: SEMI_FINAL },
  { id: "quarter final", value: QUARTER_FINAL },
  { id: "eliminator", value: ELIMINATOR },
  { id: "league", value: LEAGUE },
  { id: "practice", value: PRACTICE },
  { id: "qualifier", value: QUALIFIER },
  { id: "super league", value: SUPER_LEAGUE },
  { id: "3rd position", value: THIRD_POSITION },
];

export const getMatchTypeId: { [key: string]: string } = {
  f: "final",
  s: "semi final",
  q: "quarter final",
  e: "eliminator",
  l: "league",
  p: "practice",
  ql: "qualifier",
  sl: "super league",
  "3p": "3rd position",
};

export const officiatersData = [
  { id: "umpire", value: UMPIRE },
  { id: "player", value: PLAYER },
  { id: "team", value: TEAM },
];

export const formInitialValues = {
  teamOneId: "",
  teamTwoId: "",
  matchType: "league",
  startDate: "",
  startTime: "",
  groundId: "",
  officiater: "umpire",
  umpires: [
    {
      entityType: "",
      entityId: "",
      teamId: "",
      teamPlayerOptions: [],
      umpireOptions: [],
    },
  ],
  scorers: [""],
  matchManager: "",
  publicNotes: "",
  privateNotes: "",
  sendNotifications: 0,
};

export const combineArray = (array1: string[], array2: string[]) => {
  const combined = [];
  const maxLength = Math.max(array1.length, array2.length);

  for (let i = 0; i < maxLength; i++) {
    if (i < array1.length) {
      combined.push(array1[i]);
    }
    if (i < array2.length) {
      combined.push(array2[i]);
    }
  }

  return combined;
};

const combineDateAndTime = (startDate: string, startTime: string) => {
  console.log({ startDate }, { startTime });
  if (startDate !== "" && startTime !== "") {
    const datePart = new Date(startDate).toISOString().split("T")[0];
    const date = new Date(startTime);

    const parts = startDate?.split(" "); // ["Mon", "Aug", "11", "2025", "21:58:21", "GMT-1000"]

    const year = Number(parts[3]);
    const month = String(new Date(startDate).getMonth() + 1).padStart(2, "0");
    const day = Number(parts[2]);

    // Convert the date to local time by formatting the hours, minutes, and setting seconds to 00
    const localHours = date.getHours().toString().padStart(2, "0");
    const localMinutes = date.getMinutes().toString().padStart(2, "0");
    const localSeconds = "00"; // Set seconds to 00

    // Combine them into a time string
    const localTime = `${localHours}:${localMinutes}:${localSeconds}.000Z`;

    // Combine into a single ISO 8601 datetime string
    return `${year}-${month}-${day}T${localTime}`;
    // return `${datePart}T${timePart}`;
  } else if (startDate !== "" && startTime === "") return startDate;
  else if (startDate === "" && startTime !== "") return startTime;
  else return "";
};

export const convertPayload = (values: MatchDetails) => {
  return {
    teamOneId:
      values.teamOneId && values.teamOneId !== "" && values.teamOneId !== "TBD"
        ? encrypt(values.teamOneId.toString())
        : null,
    teamTwoId:
      values.teamTwoId && values.teamTwoId !== "" && values.teamTwoId !== "TBD"
        ? encrypt(values.teamTwoId.toString())
        : null,
    matchType: values?.matchType, // Static value, replace if necessary
    startDateTime: combineDateAndTime(values?.startDate, values?.startTime),
    groundId:
      values.groundId &&
      values.groundId !== "0" &&
      values.groundId !== "" &&
      values?.groundId !== "TBD"
        ? encrypt(values.groundId.toString())
        : "",
    umpires:
      values.umpires?.length > 0
        ? values.umpires
            .filter((item) => item?.entityId !== "" || item?.teamId !== "")
            .map((umpire) => ({
              entityId:
                umpire.teamId && umpire.teamId !== "0" && umpire.teamId !== ""
                  ? umpire?.teamPlayerId &&
                    umpire?.teamPlayerId !== "0" &&
                    umpire?.teamPlayerId !== ""
                    ? encrypt(umpire.teamPlayerId)
                    : ""
                  : umpire.entityId &&
                    umpire.entityId !== "" &&
                    umpire?.entityId !== "0"
                  ? encrypt(umpire.entityId)
                  : "",
              teamId:
                umpire.teamId !== "" ? encrypt(String(umpire.teamId)) : "",
              entityType: umpire.entityType === 'team' ? 'teamPlayer' : umpire.entityType || "player",
            }))
        : [],
    scorers:
      values.scorers?.length > 0
        ? values.scorers
            .filter((item) => item !== "")
            ?.map((scorer) => encrypt(scorer.toString()))
        : [],
    matchManager: values?.matchManager, // Static value, replace if necessary
    publicNotes: values?.publicNotes, // Static value, replace if necessary
    privateNotes: values?.privateNotes, // Static value, replace if necessary
    sendNotifications: values.sendNotifications,
    forceProceed: 0, // Static value
  };
};

const getUmpires = (data: FixtureList) => {
  const umpires = [];

  for (let i = 1; i <= 4; i++) {
    const teamId = data[`umpire${i}TeamId` as keyof FixtureList];
    const tpId = data[`umpire${i}TPId` as keyof FixtureList];
    let entityId = tpId || data[`umpire${i}Id` as keyof FixtureList];

    // Determine entity type
    let entityType = "";
    if (teamId) {
      entityType = "teamPlayer";
    } else if (entityId) {
      entityType = "umpire";
    }

    const entityText =
      data[`umpire${i}` as keyof FixtureList] ||
      data[`umpire${i}Name` as keyof FixtureList];

    // Add object to umpires array if it has a valid entityId or entityText
    if (entityId || entityText) {
      umpires.push({
        entityType,
        entityId:
          teamId !== 0
            ? String(teamId)
            : entityId
            ? String(entityId) || ""
            : "",
        teamId: teamId !== 0 ? teamId.toString() : "",
        entityText: entityText || "",
        teamPlayerOptions: [],
        umpireOptions: [],
        teamPlayerId:
          entityType === "teamPlayer"
            ? tpId && tpId !== ""
              ? String(tpId)
              : String(data[`umpire${i}Id` as keyof FixtureList]) &&
                String(data[`umpire${i}Id` as keyof FixtureList]) !== ""
              ? String(data[`umpire${i}Id` as keyof FixtureList])
              : ""
            : "",
      });
    }
  }

  return umpires;
};

// const getUmpires = (data: FixtureList) => {
//   const umpires = [];
//   for (let i = 1; i <= 4; i++) {
//     if (
//       data[`umpire${i}Id` as keyof FixtureList] ||
//       data[`umpire${i}TeamId` as keyof FixtureList]
//     ) {
//       umpires.push({
//         entityType: "umpire",
//         entityId: String(data[`umpire${i}Id` as keyof FixtureList] ?? "") || "",
//         teamId:
//           String(data[`umpire${i}TeamId` as keyof FixtureList] ?? "") || "",
//         entityText: "",
//       });
//     }
//   }
//   return umpires?.length === 0
//     ? [{ entityType: "", entityId: "", teamId: "" }]
//     : umpires;
// };

// Function to dynamically extract scorer data
const getScorers = (data: FixtureList) => {
  const scorers = [];
  for (let i = 1; i <= 2; i++) {
    const key = i === 1 ? "scorerId" : `scorer${i}Id`;
    if (data[key as keyof FixtureList]) {
      scorers.push(data[key as keyof FixtureList].toString());
    }
  }

  return scorers?.length === 0 ? [""] : scorers;
};

export const convertToISODate = (date: string, fixedFormatDate: string) => {
  if (date && date !== "TBD") {
    const [month, day, year] = date.split("/");
    return new Date(`${year}-${month}-${day}T00:00:00Z`).toISOString();
  } else if (fixedFormatDate && fixedFormatDate !== "TBD") {
    return new Date(`${fixedFormatDate}T00:00:00Z`).toISOString();
  }
  return "";
};

export const convertToReadableDate = (
  date: string,
  fixedFormatDate: string
) => {
  if (date && date !== "TBD") {
    const [month, day, year] = date.split("/");
    return new Date(`${year}-${month}-${day}T00:00:00Z`).toString();
  } else if (fixedFormatDate && fixedFormatDate !== "TBD") {
    return new Date(`${fixedFormatDate}T00:00:00Z`).toString();
  }
  return "";
};

export const convertToISOTime = (time: string) => {
  if (time && time !== "TBD") {
    const [timePart, period] = time.split(" ");
    const [hours, minutes, seconds] = timePart.split(":").map(Number);
    let hours24 = period === "PM" && hours < 12 ? hours + 12 : hours;
    if (period === "AM" && hours === 12) hours24 = 0;

    const date = new Date();
    date.setHours(hours24, minutes, seconds || 0, 0);
    return moment(date).local().format();
  }
  return "";
};

export const getInitialValues = (data: FixtureList) => {
  return {
    series: data?.seriesId,
    teamOneId: data.teamOne || "",
    teamTwoId: data.teamTwo || "",
    matchType: getMatchTypeId?.[data?.matchType ?? ""] || "",
    startDate: convertToReadableDate(data?.date, data.fixedFormatDate),
    startTime: convertToISOTime(data.time) || "",
    groundId: String(data.groundId) || "",
    officiater: "umpire",
    umpires: getUmpires(data),
    scorers: getScorers(data),
    matchManager: data.matchManager || "",
    publicNotes: data.notes || "",
    privateNotes: data.comment || "",
    sendNotifications: 0,
  };
};
