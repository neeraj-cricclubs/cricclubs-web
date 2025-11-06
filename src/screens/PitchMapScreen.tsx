import { HStack, VStack } from "@gluestack-ui/themed";
import { RouteProp } from "@react-navigation/native";
import { t } from "i18next";
import React, { useRef, useState } from "react";
import { Platform } from "react-native";
import { useSelector } from "react-redux";
import { PitchMapDirection } from "../../assets/svgs/PitchMapDirection";
import { CancelButton } from "../components/CancelButton";
import { SubmitButton } from "../components/SubmitButton";
import { CricketController } from "../controllers/CricketController";
import { useCustomBackHandler } from "../hooks/useCustomBackHandler";
import { StackParamsList } from "../interfaces/NavigationInterface";
import { BallObject } from "../interfaces/ScoringInterface";
import { AppStackParamList } from "../routes/AppStack";
import { getActionsData } from "../store/selector";
import { colors } from "../styles/colors";
import {
  ACTION_LOGS,
  addActionsBeforeBallSave,
} from "../utils/actionsBeforeBallUtils";
import { SCORING_SCREEN_V1, WAGON_WHEEL_DIRECTIONS } from "../utils/strings";
import { useGlSelector } from "../utils/perf-improvement/gl-redux/gl-redux";

interface PitchMapScreenProps<T extends keyof AppStackParamList>
  extends StackParamsList<T> {
  route: RouteProp<
    {
      params: {
        data?: any;
        runs?: number;
        isSix?: boolean;
        isFour?: boolean;
        ballType?: string;
      };
    },
    "params"
  >;
}

export const PitchMapScreen = ({
  navigation,
  route,
}: PitchMapScreenProps<"Pitch Map">) => {
  const cricketController = new CricketController();
  const actionsData = useGlSelector(getActionsData);

  const { ballType, runs, isFour, isSix, data = {} } = route.params ?? {};

  const [px1, setPx1] = useState<any>();
  const [px2, setPx2] = useState<any>();
  const [py1, setPy1] = useState<any>();
  const [py2, setPy2] = useState<any>();
  const [ps1, setPs1] = useState<number>();
  const [ps2, setPs2] = useState<number>(680);
  const [topCellNumber, setTopCellNumber] = useState(null);
  const [bottomCellNumber, setBottomCellNumber] = useState(null);
  const pitchMapRef = useRef("");

  const topColorsRef = useRef([]);

  const topMap = (ev, number) => {
    let locationX;
    let locationY;

    if (Platform.OS === "web") {
      locationX = ev.nativeEvent?.offsetX;
      locationY = ev.nativeEvent?.offsetY;
    } else {
      locationX = ev.nativeEvent?.locationX;
      locationY = ev.nativeEvent?.locationY;
    }

    setTopCellNumber(number + 1);

    if (px1 == undefined) setPx1(locationX);
    if (py1 == undefined) setPy1(locationY);

    setPx2(locationX);
    setPy2(locationY);
    topColorsRef.current = [];

    for (let i = 0; i < 9; i++) {
      if (i != number) topColorsRef.current.push("#FFF2E2");
      if (i == number) topColorsRef.current.push("#B3B3B3");
    }
  };

  const bottomMap = (ev, cellNumber, lineNumber) => {
    let locationX;
    let locationY;

    if (Platform.OS === "web") {
      locationX = ev.nativeEvent?.offsetX;
      locationY = ev.nativeEvent?.offsetY;
    } else {
      locationX = ev.nativeEvent?.locationX;
      locationY = ev.nativeEvent?.locationY;
    }

    setBottomCellNumber(cellNumber);

    if (lineNumber == 1) {
      setPs1(25);
      setPs2(540);
    } else if (lineNumber == 2) {
      setPs1(150);
      setPs2(540);
    } else if (lineNumber == 3) {
      setPs1(273);
      setPs2(540);
    }

    setPx1(locationX);
    setPy1(locationY);
    setPx2(locationX);
    setPy2(locationY);
    topColorsRef.current = [];

    for (let i = 0; i < 9; i++) {
      topColorsRef.current.push("#FFF2E2");
    }
  };

  const callCreateBall = async ({
    sendPitchMap = false,
  }: {
    sendPitchMap?: boolean;
  }) => {

    let ballData: BallObject = {
      ballType,
      runs,
      isFour,
      isSix,
      ...data,
    };

    if (sendPitchMap && pitchMapRef?.current)
      ballData.pitchMap = pitchMapRef.current;

    navigation.navigate(SCORING_SCREEN_V1);
    await cricketController.createBall(ballData);
    // navigation.goBack();
  };

  const onClickSubmit = () => {
    addActionsBeforeBallSave(ACTION_LOGS.SAVE_PITCHMAP);
    if (!topCellNumber && !bottomCellNumber) pitchMapRef.current = "";
    else {
      pitchMapRef.current = `${topCellNumber}-${bottomCellNumber}-${px1?.toFixed(
        2
      )};${py1?.toFixed(2)}-${px2?.toFixed(2)};${py2?.toFixed(2)}`;
    }

    if (actionsData?.enableDirections) {
      navigation.navigate(WAGON_WHEEL_DIRECTIONS, {
        // ballType,
        // runs,
        // isFour,
        // isSix,
        data,
        pitchMap: pitchMapRef.current,
      });
    } else {
      callCreateBall({ sendPitchMap: true });
    }
  };

  // TODO Navigation should occur immediately
  useCustomBackHandler(() => {
    navigation.goBack();
    callCreateBall({});
  });

  return (
    <VStack flex={1} alignItems="center" bg={colors.white} pt={24}>
      <PitchMapDirection
        px1={px1}
        px2={px2}
        py1={py1}
        py2={py2}
        ps1={ps1}
        ps2={ps2}
        ref={topColorsRef}
        topMap={({ ev, number }) => topMap(ev, number)}
        bottomMap={({ ev, cellNumber, lineNumber }) =>
          bottomMap(ev, cellNumber, lineNumber)
        }
      />
      <HStack
        py={14}
        pr={13}
        gap={20}
        left={0}
        right={0}
        bottom={0}
        borderTopWidth={1}
        position="absolute"
        justifyContent="flex-end"
        borderTopColor={colors.borderColor1}
      >
        <CancelButton
          title={t("CANCEL")}
          onPress={() => {
            addActionsBeforeBallSave(ACTION_LOGS.PITCHMAP_CANCEL);
            callCreateBall({});
          }}
        />
        <SubmitButton title={t("SAVE")} onPress={onClickSubmit} />
      </HStack>
    </VStack>
  );
};
