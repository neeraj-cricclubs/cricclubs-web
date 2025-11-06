import {
  HStack,
  Pressable,
  ScrollView,
  Text,
  View,
  VStack,
} from "@gluestack-ui/themed";
import { useNavigation } from "@react-navigation/native";
import React, { useState } from "react";
import { useSelector } from "react-redux";
import { getActionsData } from "../../../../store/selector";
import { newDesignColors } from "../../../../styles/colors";
import {
  BYE,
  LEG_BYE,
  NO_BALL_AS_GOOD_BALL,
  OFF_THE_BAT,
} from "../../../../utils/strings";
import { BottomSheet } from "../../../BottomSheet";
import { Radio } from "../../../Radio";
import {
  Extra,
  ExtrasBottomSheetProps,
  NoBall,
} from "../BallTypesPanel.interfaces";
import { ExtrasBallTypesComponent } from "../ExtrasBallTypesComponent";
import { ballTypes } from "./NoBallsBottomSheet.constants";
import { useGlSelector } from "../../../../utils/perf-improvement/gl-redux/gl-redux";

export const NoBallsBottomSheet = (
  props: Omit<ExtrasBottomSheetProps, "children">
) => {
  const actionsData = useGlSelector(getActionsData);
  const [noBallType, setNoBallType] = useState<keyof NoBall>(
    OFF_THE_BAT as keyof NoBall
  );

  const navigation = useNavigation();

  const noballRuns = Number(actionsData?.noballRuns ?? 1);


  const data: Extra[] = [
    actionsData?.noBallAsGoodBall && {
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
          {
            id: "NB+4",
            value: "NB+4",
            ballType: "Good No Ball of Bat",
            runs: noballRuns + 4,
            isFour: true,
            isSix: false,
          },
          {
            id: "NB+5",
            value: "NB+5",
            ballType: "Good No Ball of Bat",
            runs: noballRuns + 5,
            isFour: true,
            isSix: false,
          },
          {
            id: "NB+6",
            value: "NB+6",
            ballType: "Good No Ball of Bat",
            runs: noballRuns + 6,
            isFour: false,
            isSix: true,
          },
          { id: "more", value: "More" },
          {
            id: "NB+7",
            value: "NB+7",
            ballType: "Good No Ball of Bat",
            runs: noballRuns + 7,
            isFour: false,
            isSix: true,
          },
          {
            id: "NB+8",
            value: "NB+8",
            ballType: "Good No Ball of Bat",
            runs: noballRuns + 8,
            isFour: false,
            isSix: true,
          },
          {
            id: "NB+9",
            value: "NB+9",
            ballType: "Good No Ball of Bat",
            runs: noballRuns + 9,
            isFour: false,
            isSix: true,
          },
        ],
        [BYE]: [
          {
            id: "NB",
            value: "NB",
            disabled: true,
            ballType: "Good No Ball Bye",
            runs: noballRuns,
            isFour: false,
            isSix: false,
          },
          {
            id: "NB+1",
            value: "NB+1",
            ballType: "Good No Ball Bye",
            runs: noballRuns + 1,
            isFour: false,
            isSix: false,
          },
          {
            id: "NB+2",
            value: "NB+2",
            ballType: "Good No Ball Bye",
            runs: noballRuns + 2,
            isFour: false,
            isSix: false,
          },
          {
            id: "NB+3",
            value: "NB+3",
            ballType: "Good No Ball Bye",
            runs: noballRuns + 3,
            isFour: false,
            isSix: false,
          },

          {
            id: "NB+4",
            value: "NB+4",
            ballType: "Good No Ball Bye",
            runs: noballRuns + 4,
            isFour: false,
            isSix: false,
          },
          {
            id: "NB+5",
            value: "NB+5",
            ballType: "Good No Ball Bye",
            runs: noballRuns + 5,
            isFour: false,
            isSix: false,
          },
          {
            id: "NB+6",
            value: "NB+6",
            ballType: "Good No Ball Bye",
            runs: noballRuns + 6,
            isFour: false,
            isSix: false,
          },
          { id: "more", value: "More" },
          {
            id: "NB+7",
            value: "NB+7",
            ballType: "Good No Ball Bye",
            runs: noballRuns + 7,
            isFour: false,
            isSix: false,
          },
          {
            id: "NB+8",
            value: "NB+8",
            ballType: "Good No Ball Bye",
            runs: noballRuns + 8,
            isFour: false,
            isSix: false,
          },
          {
            id: "NB+9",
            value: "NB+9",
            ballType: "Good No Ball Bye",
            runs: noballRuns + 9,
            isFour: false,
            isSix: false,
          },
        ],
        [LEG_BYE]: [
          {
            id: "NB",
            value: "NB",
            disabled: true,
            ballType: "Good No Ball Leg Bye",
            runs: noballRuns,
            isFour: false,
            isSix: false,
          },
          {
            id: "NB+1",
            value: "NB+1",
            ballType: "Good No Ball Leg Bye",
            runs: noballRuns + 1,
            isFour: false,
            isSix: false,
          },
          {
            id: "NB+2",
            value: "NB+2",
            ballType: "Good No Ball Leg Bye",
            runs: noballRuns + 2,
            isFour: false,
            isSix: false,
          },
          {
            id: "NB+3",
            value: "NB+3",
            ballType: "Good No Ball Leg Bye",
            runs: noballRuns + 3,
            isFour: false,
            isSix: false,
          },
          {
            id: "NB+4",
            value: "NB+4",
            ballType: "Good No Ball Leg Bye",
            runs: noballRuns + 4,
            isFour: false,
            isSix: false,
          },
          {
            id: "NB+5",
            value: "NB+5",
            ballType: "Good No Ball Leg Bye",
            runs: noballRuns + 5,
            isFour: false,
            isSix: false,
          },
          {
            id: "NB+6",
            value: "NB+6",
            ballType: "Good No Ball Leg Bye",
            runs: noballRuns + 6,
            isFour: false,
            isSix: false,
          },
          { id: "more", value: "More" },
          {
            id: "NB+7",
            value: "NB+7",
            ballType: "Good No Ball Leg Bye",
            runs: noballRuns + 7,
            isFour: false,
            isSix: false,
          },
          {
            id: "NB+8",
            value: "NB+8",
            ballType: "Good No Ball Leg Bye",
            runs: noballRuns + 8,
            isFour: false,
            isSix: false,
          },
          {
            id: "NB+9",
            value: "NB+9",
            ballType: "Good No Ball Leg Bye",
            runs: noballRuns + 9,
            isFour: false,
            isSix: false,
          },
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

          {
            id: "NB+4",
            value: "NB+4",
            ballType: "No Ball of Bat",
            runs: noballRuns + 4,
            isFour: true,
            isSix: false,
          },
          {
            id: "NB+5",
            value: "NB+5",
            ballType: "No Ball of Bat",
            runs: noballRuns + 5,
            isFour: true,
            isSix: false,
          },
          {
            id: "NB+6",
            value: "NB+6",
            ballType: "No Ball of Bat",
            runs: noballRuns + 6,
            isFour: false,
            isSix: true,
          },
          { id: "more", value: "More" },
          {
            id: "NB+7",
            value: "NB+7",
            ballType: "No Ball of Bat",
            runs: noballRuns + 7,
            isFour: false,
            isSix: true,
          },
          {
            id: "NB+8",
            value: "NB+8",
            ballType: "No Ball of Bat",
            runs: noballRuns + 8,
            isFour: false,
            isSix: true,
          },
          {
            id: "NB+9",
            value: "NB+9",
            ballType: "No Ball of Bat",
            runs: noballRuns + 9,
            isFour: false,
            isSix: true,
          },
        ],
        [BYE]: [
          {
            id: "NB",
            value: "NB",
            disabled: true,
            ballType: "No Ball Bye",
            runs: noballRuns,
            isFour: false,
            isSix: false,
          },
          {
            id: "NB+1",
            value: "NB+1",
            ballType: "No Ball Bye",
            runs: noballRuns + 1,
            isFour: false,
            isSix: false,
          },
          {
            id: "NB+2",
            value: "NB+2",
            ballType: "No Ball Bye",
            runs: noballRuns + 2,
            isFour: false,
            isSix: false,
          },
          {
            id: "NB+3",
            value: "NB+3",
            ballType: "No Ball Bye",
            runs: noballRuns + 3,
            isFour: false,
            isSix: false,
          },
          {
            id: "NB+4",
            value: "NB+4",
            ballType: "No Ball Bye",
            runs: noballRuns + 4,
            isFour: false,
            isSix: false,
          },
          {
            id: "NB+5",
            value: "NB+5",
            ballType: "No Ball Bye",
            runs: noballRuns + 5,
            isFour: false,
            isSix: false,
          },
          {
            id: "NB+6",
            value: "NB+6",
            ballType: "No Ball Bye",
            runs: noballRuns + 6,
            isFour: false,
            isSix: false,
          },
          { id: "more", value: "More" },
          {
            id: "NB+7",
            value: "NB+7",
            ballType: "No Ball Bye",
            runs: noballRuns + 7,
            isFour: false,
            isSix: false,
          },
          {
            id: "NB+8",
            value: "NB+8",
            ballType: "No Ball Bye",
            runs: noballRuns + 8,
            isFour: false,
            isSix: false,
          },
          {
            id: "NB+9",
            value: "NB+9",
            ballType: "No Ball Bye",
            runs: noballRuns + 9,
            isFour: false,
            isSix: false,
          },
        ],
        [LEG_BYE]: [
          {
            id: "NB",
            value: "NB",
            disabled: true,
            ballType: "No Ball Leg Bye",
            runs: noballRuns,
            isFour: false,
            isSix: false,
          },
          {
            id: "NB+1",
            value: "NB+1",
            ballType: "No Ball Leg Bye",
            runs: noballRuns + 1,
            isFour: false,
            isSix: false,
          },
          {
            id: "NB+2",
            value: "NB+2",
            ballType: "No Ball Leg Bye",
            runs: noballRuns + 2,
            isFour: false,
            isSix: false,
          },
          {
            id: "NB+3",
            value: "NB+3",
            ballType: "No Ball Leg Bye",
            runs: noballRuns + 3,
            isFour: false,
            isSix: false,
          },
          {
            id: "NB+4",
            value: "NB+4",
            ballType: "No Ball Leg Bye",
            runs: noballRuns + 4,
            isFour: false,
            isSix: false,
          },
          {
            id: "NB+5",
            value: "NB+5",
            ballType: "No Ball Leg Bye",
            runs: noballRuns + 5,
            isFour: false,
            isSix: false,
          },
          {
            id: "NB+6",
            value: "NB+6",
            ballType: "No Ball Leg Bye",
            runs: noballRuns + 6,
            isFour: false,
            isSix: false,
          },
          { id: "more", value: "More" },
          {
            id: "NB+7",
            value: "NB+7",
            ballType: "No Ball Leg Bye",
            runs: noballRuns + 7,
            isFour: false,
            isSix: false,
          },
          {
            id: "NB+8",
            value: "NB+8",
            ballType: "No Ball Leg Bye",
            runs: noballRuns + 8,
            isFour: false,
            isSix: false,
          },
          {
            id: "NB+9",
            value: "NB+9",
            ballType: "No Ball Leg Bye",
            runs: noballRuns + 9,
            isFour: false,
            isSix: false,
          },
        ],
      },
    },
  ].filter(Boolean);

  return (
    <BottomSheet {...props}>
      <View alignItems="center" mt={10}>
        <Text variant="mediumText12Black" mb={4}>
          No Ball
        </Text>
        <HStack>
          <Text variant="mediumText12Black">{`(NB = `}</Text>
          <Pressable
            borderBottomWidth={1}
            borderBottomColor={newDesignColors.primaryColor}
            onPress={() => {
              props?.onClose?.();
              navigation?.navigate("Actions", { openExtras: true });
            }}
          >
            <Text variant="mediumText12Primary">{`${noballRuns} ${
              noballRuns > 1 ? "runs" : "run"
            }`}</Text>
          </Pressable>
          <Text variant="mediumText12Black">{")"}</Text>
        </HStack>
      </View>
      <HStack mt={10} px={20} gap={20}>
        {ballTypes?.map((type) => (
          <Radio
            label={type.label}
            handlePress={() => setNoBallType(type?.value as keyof NoBall)}
            isActive={noBallType == type?.value}
            key={type?.value}
          />
        ))}
      </HStack>
      <ScrollView
        w={"100%"}
        nestedScrollEnabled
        contentContainerStyle={{ marginBottom: 20 }}
      >
        {data?.map((item) => (
          <VStack key={item?.value}>
            <Text variant="mediumText14DotColor" py={10} px={10}>
              {item?.title}
            </Text>
            <ExtrasBallTypesComponent
              data={item?.value?.[noBallType]}
              callback={props?.callback}
              onClose={props?.onClose}
            />
          </VStack>
        ))}
      </ScrollView>
    </BottomSheet>
  );
};
