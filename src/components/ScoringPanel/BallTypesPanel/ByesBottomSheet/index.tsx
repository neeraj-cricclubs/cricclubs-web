import { ScrollView, Text, View, VStack } from "@gluestack-ui/themed";
import { BottomSheet } from "../../../BottomSheet";
import { Extra, ExtrasBottomSheetProps } from "../BallTypesPanel.interfaces";
import { ExtrasBallTypesComponent } from "../ExtrasBallTypesComponent";
import React from "react";

export const ByesBottomSheet = (
  props: Omit<ExtrasBottomSheetProps, "children">
) => {
  const data: Extra = {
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
        id: "more",
        value: "More",
        ballType: "",
        runs: 0,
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
  };

  return (
    <BottomSheet {...props}>
      <View alignItems="center" mt={10}>
        <Text variant="mediumText12Black" mb={15}>
          Byes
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
