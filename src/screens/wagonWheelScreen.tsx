import { HStack, VStack } from "@gluestack-ui/themed";
import { RouteProp } from "@react-navigation/native";
import React, { useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { Dimensions, Platform } from "react-native";
import { WagonWheelDirection } from "../../assets/svgs/WagonWheelDirection";
import { CancelButton } from "../components/CancelButton";
import { SubmitButton } from "../components/SubmitButton";
import { CricketController } from "../controllers/CricketController";
import { useCustomBackHandler } from "../hooks/useCustomBackHandler";
import { StackParamsList } from "../interfaces/NavigationInterface";
import { BallObject } from "../interfaces/ScoringInterface";
import { AppStackParamList } from "../routes/AppStack";
import { colors } from "../styles/colors";
import {
  ACTION_LOGS,
  addActionsBeforeBallSave,
} from "../utils/actionsBeforeBallUtils";
import { SCORING_SCREEN_V1 } from "../utils/strings";

interface WagonWheelScreenProps<T extends keyof AppStackParamList>
  extends StackParamsList<T> {
  route: RouteProp<
    {
      params: {
        data?: any;
        runs?: number;
        isSix?: boolean;
        isFour?: boolean;
        ballType?: string;
        pitchMap?: string;
      };
    },
    "params"
  >;
}

export const WagonWheelScreen = ({
  navigation,
  route,
}: WagonWheelScreenProps<"Wagon Wheel">) => {
  const { t } = useTranslation();

  const cricketController = new CricketController();

  const {
    ballType,
    runs,
    isFour,
    isSix,
    pitchMap,
    data = {},
  } = route.params ?? {};

  const deviceWidth = Dimensions.get("window").width;
  const ratio = 2101 / (deviceWidth + 13);

  const [ballDirection, setBallDirection] = useState<{
    pX: number;
    pY: number;
  }>({
    pX: 995,
    pY: 895,
  });
  const wagonWheelDirectionsRef = useRef("");

  /**Handles the wagon wheel directions   */
  const handleWagonWheelDirections = (event: any) => {
    let locationX;
    let locationY;

    if (Platform.OS === "web") {
      locationX = event?.nativeEvent?.offsetX;
      locationY = event?.nativeEvent?.offsetY;
    } else {
      locationX = event?.nativeEvent?.locationX;
      locationY = event?.nativeEvent?.locationY;
    }

    const pX = locationX * ratio;
    const pY = locationY * ratio;

    const calculatedAngleDeg =
      Math.ceil((Math.atan2(pY - 895, pX - 995) * 180) / Math.PI) + 90;
    const normalizedAngleDeg =
      calculatedAngleDeg < 0 ? calculatedAngleDeg + 360 : calculatedAngleDeg;

    const calculatedBallDistance = Math.ceil(
      Math.sqrt((995 - pX) * (995 - pX) + (895 - pY) * (895 - pY))
    );

    const calculatedDistPerc = Math.ceil((calculatedBallDistance * 100) / 1024);

    let direction = `${normalizedAngleDeg};${calculatedBallDistance};${calculatedDistPerc}-${pX.toFixed(
      2
    )},${pY.toFixed(2)}`;

    wagonWheelDirectionsRef.current = direction;
    setBallDirection({ pX, pY });
  };

  const callCreateBall = ({
    sendPitchMapAndDirections = false,
  }: {
    sendPitchMapAndDirections?: boolean;
  }) => {
    let ballData: BallObject = {
      ballType,
      runs,
      isFour,
      isSix,
      ...data,
    };

    if (sendPitchMapAndDirections && pitchMap) {
      ballData.pitchMap = pitchMap;
    }

    if (sendPitchMapAndDirections && wagonWheelDirectionsRef.current) {
      ballData.direction = wagonWheelDirectionsRef.current;
    }

    cricketController.createBall(ballData);
  };

  const onClickSubmit = () => {
    addActionsBeforeBallSave(ACTION_LOGS.SAVE_WAGON_WHEEL);
    navigation.navigate(SCORING_SCREEN_V1);
    callCreateBall({ sendPitchMapAndDirections: true });
  };

  // TODO Navigation should occur immediately
  useCustomBackHandler(() => {
    navigation.navigate(SCORING_SCREEN_V1);
    callCreateBall({});
  });

  return (
    <VStack flex={1} alignItems="center" bg={colors.white} pt={24}>
      <WagonWheelDirection
        deviceWidth={deviceWidth}
        ballDirection={ballDirection}
        onClickBallDirection={({ event }) => handleWagonWheelDirections(event)}
      />
      <VStack bg={colors.white} w={10} h={9} mt={-9} />
      <HStack
        py={14}
        gap={20}
        left={0}
        right={0}
        bottom={0}
        pr={13}
        borderTopWidth={1}
        position="absolute"
        justifyContent="flex-end"
        borderTopColor={colors.borderColor1}
      >
        <CancelButton
          title={t("CANCEL")}
          onPress={() => {
            addActionsBeforeBallSave(ACTION_LOGS.WAGON_WHEEL_CANCEL);
            navigation.navigate(SCORING_SCREEN_V1);
            callCreateBall({});
          }}
        />
        <SubmitButton title={t("SAVE")} onPress={onClickSubmit} />
      </HStack>
    </VStack>
  );
};
