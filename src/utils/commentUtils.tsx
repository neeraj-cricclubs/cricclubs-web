import { Comment } from "../interfaces/commentsInterface";
import {
  COVER,
  LONG_OFF,
  MID_WICKET,
  POINT,
  SQUARE_LEG,
  STRAIGHT,
  THIRD_MAN,
  WIDE,
} from "./strings";

export const ballDirections: string[] = [
  LONG_OFF,
  THIRD_MAN,
  POINT,
  COVER,
  WIDE,
  SQUARE_LEG,
  STRAIGHT,
  MID_WICKET,
];

export const setPredefinedComments = ({
  title,
  batsmanName = "",
}: {
  title: string;
  batsmanName: string;
}): Comment[] => {
  if (title == LONG_OFF) {
    return [
      {
        id: 1,
        desc:
          "Wow! Supreme use of the feet by " +
          batsmanName +
          ". Dances down the track to a length ball outside off and spanks it to long off for a boundary. That went to the fence like a tracer bullet.",
      },
      {
        id: 2,
        desc:
          "SIX! Bang! " +
          batsmanName +
          " likes it there. Thats a top class shot. Short in length wide outside off, " +
          batsmanName +
          " latches onto it and slams it over long off. It goes all the way",
      },
      { id: 3, desc: "driven superbly towards long off" },
      {
        id: 4,
        desc: "Its a big hit over long off for six. Mighty strike!!!",
      },
      { id: 5, desc: "thumps it right over long-off for a glorious six" },
    ];
  } else if (title == THIRD_MAN) {
    return [
      {
        id: 1,
        desc: "Thick outside edge towards third man and finds the boundary",
      },
      { id: 2, desc: batsmanName + " cuts it through thrid man fence" },
    ];
  } else if (title == POINT) {
    return [
      {
        id: 1,
        desc: "cracking square drive through point. That reached the fence in a jiffy",
      },
      {
        id: 2,
        desc: "makes room and slashes it towards point for four runs",
      },
      {
        id: 3,
        desc: "hits hard right over point for half-a-dozen. Massive! Clean Hit !",
      },
      {
        id: 4,
        desc:
          "SIX! Bang! " +
          batsmanName +
          " likes it there. Thats a top class shot. Short in length wide outside off, James latches onto it and slams it over point. It goes all the way",
      },
      {
        id: 5,
        desc: "cracking square drive through point. That reached the fence in a jiffy",
      },
    ];
  } else if (title == COVER) {
    return [
      { id: 1, desc: "Pushed towards cover" },
      { id: 2, desc: "Driven superbly through covers & Finds a boundary" },
      { id: 3, desc: "make room and slams it wide of cover" },
    ];
  } else if (title == WIDE) {
    return [
      {
        id: 1,
        desc: "wide, fired outside off, just misses the tramline though, wide called by Umpire",
      },
    ];
  } else if (title == SQUARE_LEG) {
    return [
      { id: 1, desc: "sweeps it over backward square leg for a boundary" },
      { id: 2, desc: "pulls it away wide of deep square leg for a boundary" },
    ];
  } else if (title == STRAIGHT) {
    return [
      {
        id: 1,
        desc: "smashes the big hit straight down the ground and sends it sailing over the sightscreen",
      },
      {
        id: 2,
        desc:
          "Glorious Straight Drive by " +
          batsmanName +
          " -- & Looks in Good touch",
      },
    ];
  } else if (title == MID_WICKET) {
    return [
      {
        id: 1,
        desc: "pulled into the gap between midwicket and mid-on. Too short, picked the length early",
      },
      { id: 2, desc: "tucks it to the right of mid-wicket" },
      { id: 3, desc: "slog-sweeps it over midwicket for six. Mighty strike" },
      { id: 4, desc: "pulls it over deep Mid-wicket for a boundary" },
    ];
  }
  return [];
};

export const removeUndefinedValues = (obj) => {
  return Object.fromEntries(
    Object.entries(obj).filter(([_, value]) => value !== undefined)
  );
};

export const getNumbersData = (length: number) =>
  Array.from({ length }, (_, i) => ({
    id: (i + 1).toString(),
    value: i + 1,
  }));

export const getNumbersStartWith = ({
  startWith,
  length,
}: {
  startWith: number;
  length: number;
}) => {
  const originalLength = length - startWith;
  return Array.from({ length: originalLength }, (_, i) => ({
    id: (startWith + i + 1).toString(),
    value: startWith + i + 1,
  }));
};

export const removeRTMPPrefix = (urlString: string) => {
  const prefix = "rtmp://";

  if (urlString?.startsWith(prefix)) {
    return urlString?.slice(prefix.length);
  }

  return urlString;
};

export const isBetween = ({
  num,
  lower,
  upper,
}: {
  num: number;
  lower: number;
  upper: number;
}) => num > lower && num < upper;
