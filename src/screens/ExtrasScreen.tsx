import {
  Box,
  Divider,
  FlatList,
  HStack,
  Pressable,
  Text,
  VStack,
} from "@gluestack-ui/themed";
import { RouteProp } from "@react-navigation/native";
import React, { useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { useSelector } from "react-redux";
import CustomButton from "../components/CustomButton";
import LoaderComponent from "../components/LoaderComponent";
import ModalComponent from "../components/ModalComponent";
import { Radio } from "../components/Radio";
import { StackParamsList } from "../interfaces/NavigationInterface";
import { BallDetails } from "../interfaces/ScoringInterface";
import { AppStackParamList } from "../routes/AppStack";
import {
  getActionsData,
  getAllInningsData,
  getCurrentInningNumber,
  getLiveMatchDetails,
} from "../store/selector";
import { newDesignColors } from "../styles/colors";
import { getInningsData } from "../utils/common";
import {
  BYE,
  IS_THIS_BOUNDARY,
  LEG_BYE,
  NO_BALL,
  NO_BALL_AS_GOOD_BALL,
  OFF_THE_BAT,
  WIDE,
  WIDE_AS_GOOD_BALL,
} from "../utils/strings";
import { checkIgnoreExtrasFlag } from "./ActionsScreen";

interface Value {
  id: string | number;
  value: string | number;
  disabled?: boolean;
  ballType: string;
  runs: number;
  isFour: boolean;
  isSix: boolean;
}

interface NoBall {
  "Off the Bat": Value[];
  Bye: Value[];
  "Leg Bye": Value[];
}

export interface Extra {
  title: string;
  value: Value[] | NoBall;
  type?: any;
}

interface ExtrasScreenProps<T extends keyof AppStackParamList>
  extends StackParamsList<T> {
  route: RouteProp<
    {
      params: {
        type?: string;
        callBack?: (ballObject: BallDetails) => void;
      };
    },
    "params"
  >;
}

const getExtras = ({
  wideRuns,
  noballRuns,
  type,
}: {
  wideRuns: number;
  noballRuns: number;
  type: string;
}): Extra[] => [
  {
    title: "Runs",
    value: [
      {
        id: 0,
        value: 0,
        ballType: "Good Ball",
        runs: 0,
        isFour: false,
        isSix: false,
      },
      {
        id: 1,
        value: 1,
        ballType: "Good Ball",
        runs: 1,
        isFour: false,
        isSix: false,
      },
      {
        id: 2,
        value: 2,
        ballType: "Good Ball",
        runs: 2,
        isFour: false,
        isSix: false,
      },
      {
        id: 3,
        value: 3,
        ballType: "Good Ball",
        runs: 3,
        isFour: false,
        isSix: false,
      },
      {
        id: "more",
        value: "...",
        ballType: "",
        runs: 0,
        isFour: false,
        isSix: false,
      },
      {
        id: 4,
        value: 4,
        ballType: "Good Ball",
        runs: 4,
        isFour: true,
        isSix: false,
      },
      {
        id: 5,
        value: 5,
        ballType: "Good Ball",
        runs: 5,
        isFour: false,
        isSix: true,
      },
      {
        id: 6,
        value: 6,
        ballType: "Good Ball",
        runs: 6,
        isFour: false,
        isSix: true,
      },
      {
        id: 7,
        value: 7,
        ballType: "Good Ball",
        runs: 7,
        isFour: false,
        isSix: false,
      },
      {
        id: 8,
        value: 8,
        ballType: "Good Ball",
        runs: 8,
        isFour: false,
        isSix: false,
      },
      {
        id: 9,
        value: 9,
        ballType: "Good Ball",
        runs: 9,
        isFour: false,
        isSix: false,
      },
      {
        id: 10,
        value: 10,
        ballType: "Good Ball",
        runs: 10,
        isFour: false,
        isSix: false,
      },
      {
        id: 11,
        value: 11,
        ballType: "Good Ball",
        runs: 11,
        isFour: false,
        isSix: false,
      },
      {
        id: 12,
        value: 12,
        ballType: "Good Ball",
        runs: 12,
        isFour: false,
        isSix: false,
      },
      {
        id: 13,
        value: 13,
        ballType: "Good Ball",
        runs: 13,
        isFour: false,
        isSix: false,
      },
      {
        id: -1,
        value: -1,
        ballType: "Good Ball",
        runs: -1,
        isFour: false,
        isSix: false,
      },
      {
        id: -2,
        value: -2,
        ballType: "Good Ball",
        runs: -2,
        isFour: false,
        isSix: false,
      },
      {
        id: -3,
        value: -3,
        ballType: "Good Ball",
        runs: -3,
        isFour: false,
        isSix: false,
      },
      {
        id: -4,
        value: -4,
        ballType: "Good Ball",
        runs: -4,
        isFour: false,
        isSix: false,
      },
      {
        id: -5,
        value: -5,
        ballType: "Good Ball",
        runs: -5,
        isFour: false,
        isSix: false,
      },
      {
        id: -6,
        value: -6,
        ballType: "Good Ball",
        runs: -6,
        isFour: false,
        isSix: false,
      },
      {
        id: -7,
        value: -7,
        ballType: "Good Ball",
        runs: -7,
        isFour: false,
        isSix: false,
      },
      {
        id: -8,
        value: -8,
        ballType: "Good Ball",
        runs: -8,
        isFour: false,
        isSix: false,
      },
      {
        id: -9,
        value: -9,
        ballType: "Good Ball",
        runs: -9,
        isFour: false,
        isSix: false,
      },
      {
        id: -10,
        value: -10,
        ballType: "Good Ball",
        runs: -10,
        isFour: false,
        isSix: false,
      },
    ],
  },
  {
    title: "Byes",
    value: [
      {
        id: "B1",
        value: "B1",
        ballType: "Bye",
        runs: 1,
        isFour: false,
        isSix: false,
      },
      {
        id: "B2",
        value: "B2",
        ballType: "Bye",
        runs: 2,
        isFour: false,
        isSix: false,
      },
      {
        id: "B3",
        value: "B3",
        ballType: "Bye",
        runs: 3,
        isFour: false,
        isSix: false,
      },
      {
        id: "B4",
        value: "B4",
        ballType: "Bye",
        runs: 4,
        isFour: false,
        isSix: false,
      },
      { id: "more", value: "..." },
      {
        id: "B5",
        value: "B5",
        ballType: "Bye",
        runs: 5,
        isFour: false,
        isSix: false,
      },
      {
        id: "B6",
        value: "B6",
        ballType: "Bye",
        runs: 6,
        isFour: false,
        isSix: false,
      },
      {
        id: "B7",
        value: "B7",
        ballType: "Bye",
        runs: 7,
        isFour: false,
        isSix: false,
      },
      {
        id: "B8",
        value: "B8",
        ballType: "Bye",
        runs: 8,
        isFour: false,
        isSix: false,
      },
      {
        id: "B9",
        value: "B9",
        ballType: "Bye",
        runs: 9,
        isFour: false,
        isSix: false,
      },
    ],
  },
  {
    title: "Leg Byes",
    value: [
      {
        id: "LB1",
        value: "LB1",
        ballType: "Leg Bye",
        runs: 1,
        isFour: false,
        isSix: false,
      },
      {
        id: "LB2",
        value: "LB2",
        ballType: "Leg Bye",
        runs: 2,
        isFour: false,
        isSix: false,
      },
      {
        id: "LB3",
        value: "LB3",
        ballType: "Leg Bye",
        runs: 3,
        isFour: false,
        isSix: false,
      },
      {
        id: "LB4",
        value: "LB4",
        ballType: "Leg Bye",
        runs: 4,
        isFour: false,
        isSix: false,
      },
      { id: "more", value: "..." },
      {
        id: "LB5",
        value: "LB5",
        ballType: "Leg Bye",
        runs: 5,
        isFour: false,
        isSix: false,
      },
      {
        id: "LB6",
        value: "LB6",
        ballType: "Leg Bye",
        runs: 6,
        isFour: false,
        isSix: false,
      },
      {
        id: "LB7",
        value: "LB7",
        ballType: "Leg Bye",
        runs: 7,
        isFour: false,
        isSix: false,
      },
      {
        id: "LB8",
        value: "LB8",
        ballType: "Leg Bye",
        runs: 8,
        isFour: false,
        isSix: false,
      },
      {
        id: "LB9",
        value: "LB9",
        ballType: "Leg Bye",
        runs: 9,
        isFour: false,
        isSix: false,
      },
    ],
  },
  {
    title: WIDE_AS_GOOD_BALL,
    value: [
      {
        id: "WD",
        value: "WD",
        ballType: "Good Wide",
        runs: wideRuns,
        isFour: false,
        isSix: false,
      },
      {
        id: "WD+1",
        value: "WD+1",
        ballType: "Good Wide",
        runs: wideRuns + 1,
        isFour: false,
        isSix: false,
      },
      {
        id: "WD+2",
        value: "WD+2",
        ballType: "Good Wide",
        runs: wideRuns + 2,
        isFour: false,
        isSix: false,
      },
      {
        id: "WD+3",
        value: "WD+3",
        ballType: "Good Wide",
        runs: wideRuns + 3,
        isFour: false,
        isSix: false,
      },
      ...(type !== WIDE ? [{ id: "more", value: "..." }] : []),
      {
        id: "WD+4",
        value: "WD+4",
        ballType: "Good Wide",
        runs: wideRuns + 4,
        isFour: false,
        isSix: false,
      },
      {
        id: "WD+5",
        value: "WD+5",
        ballType: "Good Wide",
        runs: wideRuns + 5,
        isFour: false,
        isSix: false,
      },
      {
        id: "WD+6",
        value: "WD+6",
        ballType: "Good Wide",
        runs: wideRuns + 6,
        isFour: false,
        isSix: false,
      },
      {
        id: "WD+7",
        value: "WD+7",
        ballType: "Good Wide",
        runs: wideRuns + 7,
        isFour: false,
        isSix: false,
      },
      {
        id: "WD+8",
        value: "WD+8",
        ballType: "Good Wide",
        runs: wideRuns + 8,
        isFour: false,
        isSix: false,
      },
      ...(type == WIDE
        ? [
            {
              id: "WD+9",
              value: "WD+9",
              ballType: "Good Wide",
              runs: wideRuns + 9,
              isFour: false,
              isSix: false,
            },
          ]
        : []),
    ].filter(Boolean),
  },
  {
    title: "Wide",
    value: [
      {
        id: "WD",
        value: "WD",
        ballType: "Wide",
        runs: wideRuns,
        isFour: false,
        isSix: false,
      },
      {
        id: "WD+1",
        value: "WD+1",
        ballType: "Wide",
        runs: wideRuns + 1,
        isFour: false,
        isSix: false,
      },
      {
        id: "WD+2",
        value: "WD+2",
        ballType: "Wide",
        runs: wideRuns + 2,
        isFour: false,
        isSix: false,
      },
      {
        id: "WD+3",
        value: "WD+3",
        ballType: "Wide",
        runs: wideRuns + 3,
        isFour: false,
        isSix: false,
      },
      ...(type !== WIDE ? [{ id: "more", value: "..." }] : []),
      {
        id: "WD+4",
        value: "WD+4",
        ballType: "Wide",
        runs: wideRuns + 4,
        isFour: false,
        isSix: false,
      },
      {
        id: "WD+5",
        value: "WD+5",
        ballType: "Wide",
        runs: wideRuns + 5,
        isFour: false,
        isSix: false,
      },
      {
        id: "WD+6",
        value: "WD+6",
        ballType: "Wide",
        runs: wideRuns + 6,
        isFour: false,
        isSix: false,
      },
      {
        id: "WD+7",
        value: "WD+7",
        ballType: "Wide",
        runs: wideRuns + 7,
        isFour: false,
        isSix: false,
      },
      {
        id: "WD+8",
        value: "WD+8",
        ballType: "Wide",
        runs: wideRuns + 8,
        isFour: false,
        isSix: false,
      },
      ...(type == WIDE
        ? [
            {
              id: "WD+9",
              value: "WD+9",
              ballType: "Wide",
              runs: wideRuns + 9,
              isFour: false,
              isSix: false,
            },
          ]
        : []),
    ],
  },
  {
    title: NO_BALL_AS_GOOD_BALL,
    value: {
      [OFF_THE_BAT]: [
        {
          id: "NB",
          value: "NB",
          ballType: "Good No Ball",
          runs: noballRuns,
          isFour: false,
          isSix: false,
        },
        {
          id: "NB+1",
          value: "NB+1",
          ballType: "Good No Ball of Bat",
          runs: noballRuns + 1,
          isFour: false,
          isSix: false,
        },
        {
          id: "NB+2",
          value: "NB+2",
          ballType: "Good No Ball of Bat",
          runs: noballRuns + 2,
          isFour: false,
          isSix: false,
        },
        {
          id: "NB+3",
          value: "NB+3",
          ballType: "Good No Ball of Bat",
          runs: noballRuns + 3,
          isFour: false,
          isSix: false,
        },
        ...(type !== NO_BALL ? [{ id: "more", value: "..." }] : []),
        {
          id: "NB+4",
          value: "NB+4",
          ballType: "Good No Ball of Bat",
          runs: noballRuns + 4,
          isFour: false,
          isSix: false,
        },
        {
          id: "NB+5",
          value: "NB+5",
          ballType: "Good No Ball of Bat",
          runs: noballRuns + 5,
          isFour: false,
          isSix: false,
        },
        {
          id: "NB+6",
          value: "NB+6",
          ballType: "Good No Ball of Bat",
          runs: noballRuns + 6,
          isFour: false,
          isSix: false,
        },
        {
          id: "NB+7",
          value: "NB+7",
          ballType: "Good No Ball of Bat",
          runs: noballRuns + 7,
          isFour: false,
          isSix: false,
        },
        {
          id: "NB+8",
          value: "NB+8",
          ballType: "Good No Ball of Bat",
          runs: noballRuns + 8,
          isFour: false,
          isSix: false,
        },
        ...(type == NO_BALL
          ? [
              {
                id: "NB+9",
                value: "NB+9",
                ballType: "Good No Ball of Bat",
                runs: noballRuns + 9,
                isFour: false,
                isSix: false,
              },
            ]
          : []),
      ],
      [BYE]: [
        {
          id: "NB",
          value: "NB",
          disabled: true,
          ballType: "Good No Ball Bye",
          runs: 1,
          isFour: false,
          isSix: false,
        },
        {
          id: "NB+1",
          value: "NB+1",
          ballType: "Good No Ball Bye",
          runs: 2,
          isFour: false,
          isSix: false,
        },
        {
          id: "NB+2",
          value: "NB+2",
          ballType: "Good No Ball Bye",
          runs: 3,
          isFour: false,
          isSix: false,
        },
        {
          id: "NB+3",
          value: "NB+3",
          ballType: "Good No Ball Bye",
          runs: 4,
          isFour: false,
          isSix: false,
        },
        ...(type !== NO_BALL ? [{ id: "more", value: "..." }] : []),
        {
          id: "NB+4",
          value: "NB+4",
          ballType: "Good No Ball Bye",
          runs: 5,
          isFour: false,
          isSix: false,
        },
        {
          id: "NB+5",
          value: "NB+5",
          ballType: "Good No Ball Bye",
          runs: 6,
          isFour: false,
          isSix: false,
        },
        {
          id: "NB+6",
          value: "NB+6",
          ballType: "Good No Ball Bye",
          runs: 7,
          isFour: false,
          isSix: false,
        },
        {
          id: "NB+7",
          value: "NB+7",
          ballType: "Good No Ball Bye",
          runs: 8,
          isFour: false,
          isSix: false,
        },
        {
          id: "NB+8",
          value: "NB+8",
          ballType: "Good No Ball Bye",
          runs: 9,
          isFour: false,
          isSix: false,
        },
        ...(type == NO_BALL
          ? [
              {
                id: "NB+9",
                value: "NB+9",
                ballType: "Good No Ball Bye",
                runs: 10,
                isFour: false,
                isSix: false,
              },
            ]
          : []),
      ],
      [LEG_BYE]: [
        {
          id: "NB",
          value: "NB",
          disabled: true,
          ballType: "Good No Ball Leg Bye",
          runs: 1,
          isFour: false,
          isSix: false,
        },
        {
          id: "NB+1",
          value: "NB+1",
          ballType: "Good No Ball Leg Bye",
          runs: 2,
          isFour: false,
          isSix: false,
        },
        {
          id: "NB+2",
          value: "NB+2",
          ballType: "Good No Ball Leg Bye",
          runs: 3,
          isFour: false,
          isSix: false,
        },
        {
          id: "NB+3",
          value: "NB+3",
          ballType: "Good No Ball Leg Bye",
          runs: 4,
          isFour: false,
          isSix: false,
        },
        ...(type !== NO_BALL ? [{ id: "more", value: "..." }] : []),
        {
          id: "NB+4",
          value: "NB+4",
          ballType: "Good No Ball Leg Bye",
          runs: 5,
          isFour: false,
          isSix: false,
        },
        {
          id: "NB+5",
          value: "NB+5",
          ballType: "Good No Ball Leg Bye",
          runs: 6,
          isFour: false,
          isSix: false,
        },
        {
          id: "NB+6",
          value: "NB+6",
          ballType: "Good No Ball Leg Bye",
          runs: 7,
          isFour: false,
          isSix: false,
        },
        {
          id: "NB+7",
          value: "NB+7",
          ballType: "Good No Ball Leg Bye",
          runs: 8,
          isFour: false,
          isSix: false,
        },
        {
          id: "NB+8",
          value: "NB+8",
          ballType: "Good No Ball Leg Bye",
          runs: 9,
          isFour: false,
          isSix: false,
        },
        ...(type == NO_BALL
          ? [
              {
                id: "NB+9",
                value: "NB+9",
                ballType: "Good No Ball Leg Bye",
                runs: 10,
                isFour: false,
                isSix: false,
              },
            ]
          : []),
      ],
    },
  },
  {
    title: "No Ball",
    value: {
      [OFF_THE_BAT]: [
        {
          id: "NB",
          value: "NB",
          ballType: "No Ball",
          runs: noballRuns,
          isFour: false,
          isSix: false,
        },
        {
          id: "NB+1",
          value: "NB+1",
          ballType: "No Ball of Bat",
          runs: noballRuns + 1,
          isFour: false,
          isSix: false,
        },
        {
          id: "NB+2",
          value: "NB+2",
          ballType: "No Ball of Bat",
          runs: noballRuns + 2,
          isFour: false,
          isSix: false,
        },
        {
          id: "NB+3",
          value: "NB+3",
          ballType: "No Ball of Bat",
          runs: noballRuns + 3,
          isFour: false,
          isSix: false,
        },
        ...(type !== NO_BALL ? [{ id: "more", value: "..." }] : []),
        {
          id: "NB+4",
          value: "NB+4",
          ballType: "No Ball of Bat",
          runs: noballRuns + 4,
          isFour: false,
          isSix: false,
        },
        {
          id: "NB+5",
          value: "NB+5",
          ballType: "No Ball of Bat",
          runs: noballRuns + 5,
          isFour: false,
          isSix: false,
        },
        {
          id: "NB+6",
          value: "NB+6",
          ballType: "No Ball of Bat",
          runs: noballRuns + 6,
          isFour: false,
          isSix: false,
        },
        {
          id: "NB+7",
          value: "NB+7",
          ballType: "No Ball of Bat",
          runs: noballRuns + 7,
          isFour: false,
          isSix: false,
        },
        {
          id: "NB+8",
          value: "NB+8",
          ballType: "No Ball of Bat",
          runs: noballRuns + 8,
          isFour: false,
          isSix: false,
        },
        ...(type == NO_BALL
          ? [
              {
                id: "NB+9",
                value: "NB+9",
                ballType: "No Ball of Bat",
                runs: noballRuns + 9,
                isFour: false,
                isSix: false,
              },
            ]
          : []),
      ],
      [BYE]: [
        {
          id: "NB",
          value: "NB",
          disabled: true,
          ballType: "No Ball Bye",
          runs: 1,
          isFour: false,
          isSix: false,
        },
        {
          id: "NB+1",
          value: "NB+1",
          ballType: "No Ball Bye",
          runs: 2,
          isFour: false,
          isSix: false,
        },
        {
          id: "NB+2",
          value: "NB+2",
          ballType: "No Ball Bye",
          runs: 3,
          isFour: false,
          isSix: false,
        },
        {
          id: "NB+3",
          value: "NB+3",
          ballType: "No Ball Bye",
          runs: 4,
          isFour: false,
          isSix: false,
        },
        ...(type !== NO_BALL ? [{ id: "more", value: "..." }] : []),
        {
          id: "NB+4",
          value: "NB+4",
          ballType: "No Ball Bye",
          runs: 5,
          isFour: false,
          isSix: false,
        },
        {
          id: "NB+5",
          value: "NB+5",
          ballType: "No Ball Bye",
          runs: 6,
          isFour: false,
          isSix: false,
        },
        {
          id: "NB+6",
          value: "NB+6",
          ballType: "No Ball Bye",
          runs: 7,
          isFour: false,
          isSix: false,
        },
        {
          id: "NB+7",
          value: "NB+7",
          ballType: "No Ball Bye",
          runs: 8,
          isFour: false,
          isSix: false,
        },
        {
          id: "NB+8",
          value: "NB+8",
          ballType: "No Ball Bye",
          runs: 9,
          isFour: false,
          isSix: false,
        },
        ...(type == NO_BALL
          ? [
              {
                id: "NB+9",
                value: "NB+9",
                ballType: "No Ball Bye",
                runs: 10,
                isFour: false,
                isSix: false,
              },
            ]
          : []),
      ],
      [LEG_BYE]: [
        {
          id: "NB",
          value: "NB",
          disabled: true,
          ballType: "No Ball Leg Bye",
          runs: 1,
          isFour: false,
          isSix: false,
        },
        {
          id: "NB+1",
          value: "NB+1",
          ballType: "No Ball Leg Bye",
          runs: 2,
          isFour: false,
          isSix: false,
        },
        {
          id: "NB+2",
          value: "NB+2",
          ballType: "No Ball Leg Bye",
          runs: 3,
          isFour: false,
          isSix: false,
        },
        {
          id: "NB+3",
          value: "NB+3",
          ballType: "No Ball Leg Bye",
          runs: 4,
          isFour: false,
          isSix: false,
        },
        ...(type !== NO_BALL ? [{ id: "more", value: "..." }] : []),
        {
          id: "NB+4",
          value: "NB+4",
          ballType: "No Ball Leg Bye",
          runs: 5,
          isFour: false,
          isSix: false,
        },
        {
          id: "NB+5",
          value: "NB+5",
          ballType: "No Ball Leg Bye",
          runs: 6,
          isFour: false,
          isSix: false,
        },
        {
          id: "NB+6",
          value: "NB+6",
          ballType: "No Ball Leg Bye",
          runs: 7,
          isFour: false,
          isSix: false,
        },
        {
          id: "NB+7",
          value: "NB+7",
          ballType: "No Ball Leg Bye",
          runs: 8,
          isFour: false,
          isSix: false,
        },
        {
          id: "NB+8",
          value: "NB+8",
          ballType: "No Ball Leg Bye",
          runs: 9,
          isFour: false,
          isSix: false,
        },
        ...(type == NO_BALL
          ? [
              {
                id: "NB+9",
                value: "NB+9",
                ballType: "No Ball Leg Bye",
                runs: 10,
                isFour: false,
                isSix: false,
              },
            ]
          : []),
      ],
    },
  },
  {
    title: "Penalties +",
    value: [
      {
        id: "+P1",
        value: "+P1",
        ballType: "Add Penalties",
        runs: 1,
        isFour: false,
        isSix: false,
      },
      {
        id: "+P2",
        value: "+P2",
        ballType: "Add Penalties",
        runs: 2,
        isFour: false,
        isSix: false,
      },
      {
        id: "+P3",
        value: "+P3",
        ballType: "Add Penalties",
        runs: 3,
        isFour: false,
        isSix: false,
      },
      {
        id: "+P4",
        value: "+P4",
        ballType: "Add Penalties",
        runs: 4,
        isFour: false,
        isSix: false,
      },
      { id: "more", value: "..." },
      {
        id: "+P5",
        value: "+P5",
        ballType: "Add Penalties",
        runs: 5,
        isFour: false,
        isSix: false,
      },
      {
        id: "+P6",
        value: "+P6",
        ballType: "Add Penalties",
        runs: 6,
        isFour: false,
        isSix: false,
      },
      {
        id: "+P7",
        value: "+P7",
        ballType: "Add Penalties",
        runs: 7,
        isFour: false,
        isSix: false,
      },
      {
        id: "+P8",
        value: "+P8",
        ballType: "Add Penalties",
        runs: 8,
        isFour: false,
        isSix: false,
      },
      {
        id: "+P9",
        value: "+P9",
        ballType: "Add Penalties",
        runs: 9,
        isFour: false,
        isSix: false,
      },
      {
        id: "+P10",
        value: "+P10",
        ballType: "Add Penalties",
        runs: 10,
        isFour: false,
        isSix: false,
      },
      {
        id: "+P20",
        value: "+P20",
        ballType: "Add Penalties",
        runs: 20,
        isFour: false,
        isSix: false,
      },
      {
        id: "+P50",
        value: "+P50",
        ballType: "Add Penalties",
        runs: 50,
        isFour: false,
        isSix: false,
      },
      {
        id: "+P100",
        value: "+P100",
        ballType: "Add Penalties",
        runs: 100,
        isFour: false,
        isSix: false,
      },
      {
        id: "+P150",
        value: "+P150",
        ballType: "Add Penalties",
        runs: 150,
        isFour: false,
        isSix: false,
      },
    ],
  },
  {
    title: "Penalties -",
    value: [
      {
        id: "-P1",
        value: "-P1",
        ballType: "Remove Penalties",
        runs: -1,
        isFour: false,
        isSix: false,
      },
      {
        id: "-P2",
        value: "-P2",
        ballType: "Remove Penalties",
        runs: -2,
        isFour: false,
        isSix: false,
      },
      {
        id: "-P3",
        value: "-P3",
        ballType: "Remove Penalties",
        runs: -3,
        isFour: false,
        isSix: false,
      },
      {
        id: "-P4",
        value: "-P4",
        ballType: "Remove Penalties",
        runs: -4,
        isFour: false,
        isSix: false,
      },
      { id: "more", value: "..." },
      {
        id: "-P5",
        value: "-P5",
        ballType: "Remove Penalties",
        runs: -5,
        isFour: false,
        isSix: false,
      },
      {
        id: "-P6",
        value: "-P6",
        ballType: "Remove Penalties",
        runs: -6,
        isFour: false,
        isSix: false,
      },
      {
        id: "-P7",
        value: "-P7",
        ballType: "Remove Penalties",
        runs: -7,
        isFour: false,
        isSix: false,
      },
      {
        id: "-P8",
        value: "-P8",
        ballType: "Remove Penalties",
        runs: -8,
        isFour: false,
        isSix: false,
      },
      {
        id: "-P9",
        value: "-P9",
        ballType: "Remove Penalties",
        runs: -9,
        isFour: false,
        isSix: false,
      },
      {
        id: "-P10",
        value: "-P10",
        ballType: "Remove Penalties",
        runs: -10,
        isFour: false,
        isSix: false,
      },
      {
        id: "-P20",
        value: "-P20",
        ballType: "Remove Penalties",
        runs: -20,
        isFour: false,
        isSix: false,
      },
      {
        id: "-P50",
        value: "-P50",
        ballType: "Remove Penalties",
        runs: -50,
        isFour: false,
        isSix: false,
      },
      {
        id: "-P100",
        value: "-P100",
        ballType: "Remove Penalties",
        runs: -100,
        isFour: false,
        isSix: false,
      },
      {
        id: "-P150",
        value: "-P150",
        ballType: "Remove Penalties",
        runs: -150,
        isFour: false,
        isSix: false,
      },
    ],
  },
];

const ballTypes = [
  { label: OFF_THE_BAT, value: OFF_THE_BAT },
  { label: BYE, value: BYE },
  { label: LEG_BYE, value: LEG_BYE },
];

export const ExtrasScreen = ({
  navigation,
  route,
}: ExtrasScreenProps<"Extras">) => {
  const { type, callBack } = route.params ?? {};

  const { t } = useTranslation();

  const actionsData = useSelector(getActionsData);
  const inningsNumber = useSelector(getCurrentInningNumber);
  const allInningsData = useSelector(getAllInningsData);
  const matchData = useSelector(getLiveMatchDetails);

  const extras = getExtras({
    wideRuns: Number(actionsData?.wideBallRuns ?? 1),
    noballRuns: Number(actionsData?.noballRuns ?? 1),
    type: type ?? "",
  });

  const [isLoading, setIsLoading] = useState(false);
  const [isMoreItemsOpen, setIsMoreItemsOpen] = useState({
    Runs: false,
    Byes: false,
    "Leg Byes": false,
    Wide: false,
    "No Ball": false,
    "Penalties +": false,
    "Penalties -": false,
  });
  const [noBallType, setNoBallType] = useState(OFF_THE_BAT);
  const [noBallTypeAsGoodBall, setNoBallAsGoodBallType] = useState(OFF_THE_BAT);
  const [filteredItems, setFilteredItems] = useState(extras);
  const [boundaryPopUp, setBoundaryPopUp] = useState(false);
  const selectedBallRef = useRef<Value | null>();

  const currentOver = getInningsData({
    currentInningNumber: inningsNumber,
    allInningsData,
  });

  const extrasFlag = checkIgnoreExtrasFlag({
    currentOver: Math.floor(Number(currentOver?.overs)),
    ignoreExtrasLastOvers: actionsData?.ignoreExtrasLastOvers ?? 0,
    totalOvers: matchData?.overs ?? 20,
  });

  useEffect(() => {
    if (type === WIDE) {
      const extrasFiltered = extras?.filter(
        (item) =>
          item?.title === WIDE ||
          (actionsData?.wideAsGoodBall &&
            !extrasFlag &&
            item?.title === WIDE_AS_GOOD_BALL)
      );

      setFilteredItems(extrasFiltered);
    } else if (type === NO_BALL) {
      const extrasFiltered = extras?.filter(
        (item) =>
          item?.title === NO_BALL ||
          (actionsData?.noBallAsGoodBall &&
            !extrasFlag &&
            item?.title === NO_BALL_AS_GOOD_BALL)
      );

      setFilteredItems(extrasFiltered);
    } else {
      let extrasFiltered = extras;

      if (!actionsData?.wideAsGoodBall || !actionsData?.noBallAsGoodBall) {
        extrasFiltered = extras?.filter((item) => {
          if (
            !actionsData?.wideAsGoodBall &&
            item?.title === WIDE_AS_GOOD_BALL
          ) {
            return false;
          }
          if (
            !actionsData?.noBallAsGoodBall &&
            item?.title === NO_BALL_AS_GOOD_BALL
          ) {
            return false;
          }
          return true;
        });
      }

      setFilteredItems(extrasFiltered);
    }
  }, [type]);

  const toggleExpand = ({ title }: { title: string }) => {
    setIsMoreItemsOpen((prevState) => ({
      ...prevState,
      [title]: !prevState?.[title],
    }));
  };

  const renderInnerItem = ({
    innerItem,
    item,
  }: {
    innerItem: Value;
    item: Extra;
  }) => {
    return (
      <Pressable
        h={41}
        w={70}
        rounded={150}
        maxWidth={56}
        borderWidth={1}
        alignItems="center"
        justifyContent="center"
        bg={newDesignColors.white}
        disabled={innerItem?.disabled}
        opacity={innerItem?.disabled && 0.6}
        borderColor={newDesignColors.borderColor}
        onPress={() => {
          if (innerItem?.id === "more") {
            toggleExpand({ title: item?.title });
          } else {
            selectedBallRef.current = innerItem;
            if (
              (item?.title == "No Ball" ||
                item?.title == "No Ball As Good Ball") &&
              innerItem?.runs >= 4
            ) {
              setBoundaryPopUp(true);
            } else {
              setIsLoading(true);

              navigation.goBack();

              callBack({
                ballType: innerItem?.ballType,
                runs: innerItem?.runs,
                isFour: innerItem?.isFour,
                isSix: innerItem?.isSix,
              });
            }
          }
        }}
      >
        {innerItem?.id === "more" ? (
          <Text variant="textSmallSemiBold">
            {isMoreItemsOpen?.[item?.title] ? t("LESS") : t("MORE")}
          </Text>
        ) : (
          <Text variant="textSmallSemiBold">{innerItem?.value}</Text>
        )}
      </Pressable>
    );
  };

  const renderOuterItem = ({ item, index }: { item: Extra; index: number }) => {
    const isExpanded = isMoreItemsOpen?.[item?.title];
    const dataToShow =
      type == NO_BALL || type == WIDE
        ? Array.isArray(item?.value)
          ? item?.value
          : item?.title === NO_BALL
          ? item?.value?.[noBallType]
          : item?.value?.[noBallTypeAsGoodBall]
        : isExpanded
        ? Array.isArray(item?.value)
          ? item?.value
          : item?.title === NO_BALL
          ? item?.value?.[noBallType]
          : item?.value?.[noBallTypeAsGoodBall]
        : Array.isArray(item?.value)
        ? item?.value.slice(0, 5)
        : item?.title === NO_BALL
        ? item?.value?.[noBallType].slice(0, 5)
        : item?.value?.[noBallTypeAsGoodBall].slice(0, 5);

    return (
      <Box
        px={10}
        mb={10}
        rounded={10}
        borderWidth={1}
        bg={newDesignColors.white}
        borderColor={newDesignColors.borderColor}
      >
        <VStack py={12}>
          <Text variant="mediumText15Black">{item?.title}</Text>
        </VStack>

        <Divider h={1} bg={newDesignColors.borderColor} />

        {type !== NO_BALL && item?.title === NO_BALL && (
          <HStack mt={10} px={20} gap={20}>
            {ballTypes?.map((type) => (
              <Radio
                label={type.label}
                handlePress={() => setNoBallType(type?.value)}
                isActive={noBallType == type?.value}
                key={type?.value}
              />
            ))}
          </HStack>
        )}
        {type !== NO_BALL && item?.title === NO_BALL_AS_GOOD_BALL && (
          <HStack mt={10} px={20} gap={20}>
            {ballTypes?.map((type) => (
              <Radio
                label={type.label}
                handlePress={() => setNoBallAsGoodBallType(type?.value)}
                isActive={noBallTypeAsGoodBall === type?.value}
                key={type?.value}
              />
            ))}
          </HStack>
        )}
        <FlatList
          py={12}
          gap={12}
          numColumns={5}
          data={dataToShow}
          columnWrapperStyle={{ justifyContent: "space-around" }}
          renderItem={({ item: innerItem }) =>
            renderInnerItem({ innerItem, item })
          }
        />
      </Box>
    );
  };

  return isLoading ? (
    <LoaderComponent />
  ) : (
    <VStack px={13} flex={1} bg={newDesignColors.backgroundColor}>
      {type === NO_BALL && (
        <HStack mt={10} px={13} gap={20} flexDirection="row">
          {ballTypes?.map((type) => (
            <Radio
              label={type.label}
              handlePress={() => {
                actionsData?.noBallAsGoodBall &&
                  setNoBallAsGoodBallType(type?.value);
                setNoBallType(type?.value);
              }}
              isActive={noBallType === type?.value}
              key={type?.value}
            />
          ))}
        </HStack>
      )}

      <FlatList
        pt={10}
        data={filteredItems}
        renderItem={renderOuterItem}
        ListFooterComponent={() => (
          <CustomButton
            title={t("CANCEL")}
            onPress={() => navigation.goBack()}
            pressableStyle={{
              alignSelf: "flex-end",
              marginTop: 10,
              marginBottom: 50,
            }}
          />
        )}
      />

      {boundaryPopUp && (
        <ModalComponent
          showModal={boundaryPopUp}
          onClose={() => {}}
          onClickCancel={() => {
            setBoundaryPopUp(false);
            setIsLoading(true);

            navigation.goBack();

            callBack({
              ballType: selectedBallRef.current?.ballType,
              runs: selectedBallRef.current?.runs,
              isFour: false,
              isSix: false,
            });
          }}
          onClickOk={() => {
            setBoundaryPopUp(false);
            setIsLoading(true);

            navigation.goBack();

            callBack({
              ballType: selectedBallRef.current?.ballType,
              runs: selectedBallRef.current?.runs,
              isFour: selectedBallRef.current?.runs < 6 ? true : false,
              isSix: selectedBallRef.current?.runs >= 6 ? true : false,
            });
          }}
          contentStyle={{ width: "70%" }}
          leftButtonTitle={t("NO")}
          rightButtonTitle={t("YES")}
          headerTitle={t("BOUNDARY")}
          showHeaderDivider={true}
        >
          <Text mt={10}>{IS_THIS_BOUNDARY}</Text>
        </ModalComponent>
      )}
    </VStack>
  );
};
