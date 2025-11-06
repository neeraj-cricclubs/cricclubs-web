import {
  HStack,
  Pressable,
  ScrollView,
  Text,
  View,
  VStack,
} from "@gluestack-ui/themed";
import { useNavigation } from "@react-navigation/native";
import React from "react";
import { useSelector } from "react-redux";
import { getActionsData } from "../../../../store/selector";
import { newDesignColors } from "../../../../styles/colors";
import { WIDE_AS_GOOD_BALL } from "../../../../utils/strings";
import { BottomSheet } from "../../../BottomSheet";
import { Extra, ExtrasBottomSheetProps } from "../BallTypesPanel.interfaces";
import { ExtrasBallTypesComponent } from "../ExtrasBallTypesComponent";
import { useGlSelector } from "../../../../utils/perf-improvement/gl-redux/gl-redux";

export const WidesBottomSheet = (
  props: Omit<ExtrasBottomSheetProps, "children">
) => {
  const actionsData = useGlSelector(getActionsData);

  const navigation = useNavigation();

  const wideRuns = Number(actionsData?.wideBallRuns ?? 1);

  const data: Extra[] = [
    actionsData?.wideAsGoodBall && {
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

        {
          id: "WD+4",
          value: "WD+4",
          ballType: "Good Wide",
          runs: wideRuns + 4,
          isFour: true,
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
        { id: "more", value: "More" },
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
      ],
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
        { id: "more", value: "More" },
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
      ],
    },
  ].filter(Boolean);

  return (
    <BottomSheet {...props}>
      <View alignItems="center" mt={10}>
        <Text variant="mediumText12Black" mb={4}>
          Wides
        </Text>
        <HStack>
          <Text variant="mediumText12Black">{`(Wide = `}</Text>
          <Pressable
            borderBottomWidth={1}
            borderBottomColor={newDesignColors.primaryColor}
            onPress={() => {
              props?.onClose?.();
              navigation?.navigate("Actions", { openExtras: true });
            }}
          >
            <Text variant="mediumText12Primary">{`${wideRuns} ${
              wideRuns > 1 ? "runs" : "run"
            }`}</Text>
          </Pressable>
          <Text variant="mediumText12Black">{")"}</Text>
        </HStack>
      </View>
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
              data={item?.value}
              callback={props?.callback}
              onClose={props?.onClose}
            />
          </VStack>
        ))}
      </ScrollView>
    </BottomSheet>
  );
};
