import { ScrollView, Text, View, VStack } from "@gluestack-ui/themed";
import { BottomSheet } from "../../../BottomSheet";
import { Extra, ExtrasBottomSheetProps } from "../BallTypesPanel.interfaces";
import { ExtrasBallTypesComponent } from "../ExtrasBallTypesComponent";
import React from "react";

export const LegByesBottomSheet = (
  props: Omit<ExtrasBottomSheetProps, "children">
) => {
  const data: Extra = {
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
        id: "more",
        value: "More",
        ballType: "",
        runs: 0,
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
  };
  return (
    <BottomSheet {...props}>
      <View alignItems="center" mt={10}>
        <Text variant="mediumText12Black" mb={15}>
          Leg Byes
        </Text>
      </View>
      <ScrollView
        w={"100%"}
        nestedScrollEnabled
        contentContainerStyle={{ marginBottom: 20 }}
      >
        <VStack>
          {/* <Text variant="mediumText14DotColor" py={10} px={10}>
            {data?.title}
          </Text> */}
          <ExtrasBallTypesComponent
            data={data?.value}
            callback={props?.callback}
            onClose={props?.onClose}
          />
        </VStack>
      </ScrollView>
    </BottomSheet>
  );
};
