import { ScrollView, Text, View, VStack } from "@gluestack-ui/themed";
import React from "react";
import { BottomSheet } from "../../../BottomSheet";
import { Extra, ExtrasBottomSheetProps } from "../BallTypesPanel.interfaces";
import { ExtrasBallTypesComponent } from "../ExtrasBallTypesComponent";

export const PenaltiesBottomSheet = (
  props: Omit<ExtrasBottomSheetProps, "children">
) => {
  const data: Extra[] = [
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
          isSix: false,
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
          id: "more",
          value: "More",
          ballType: "",
          runs: 0,
          isFour: false,
          isSix: false,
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
          id: "more",
          value: "More",
          ballType: "",
          runs: 0,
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
          runs: 1,
          isFour: false,
          isSix: false,
        },
        {
          id: "-P2",
          value: "-P2",
          ballType: "Remove Penalties",
          runs: 2,
          isFour: false,
          isSix: false,
        },
        {
          id: "-P3",
          value: "-P3",
          ballType: "Remove Penalties",
          runs: 3,
          isFour: false,
          isSix: false,
        },
        {
          id: "-P4",
          value: "-P4",
          ballType: "Remove Penalties",
          runs: 4,
          isFour: false,
          isSix: false,
        },
        {
          id: "-P5",
          value: "-P5",
          ballType: "Remove Penalties",
          runs: 5,
          isFour: false,
          isSix: false,
        },
        {
          id: "-P6",
          value: "-P6",
          ballType: "Remove Penalties",
          runs: 6,
          isFour: false,
          isSix: false,
        },
        {
          id: "-P7",
          value: "-P7",
          ballType: "Remove Penalties",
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
          id: "-P8",
          value: "-P8",
          ballType: "Remove Penalties",
          runs: 8,
          isFour: false,
          isSix: false,
        },
        {
          id: "-P9",
          value: "-P9",
          ballType: "Remove Penalties",
          runs: 9,
          isFour: false,
          isSix: false,
        },
        {
          id: "-P10",
          value: "-P10",
          ballType: "Remove Penalties",
          runs: 10,
          isFour: false,
          isSix: false,
        },
        {
          id: "-P20",
          value: "-P20",
          ballType: "Remove Penalties",
          runs: 20,
          isFour: false,
          isSix: false,
        },
        {
          id: "-P50",
          value: "-P50",
          ballType: "Remove Penalties",
          runs: 50,
          isFour: false,
          isSix: false,
        },
        {
          id: "-P100",
          value: "-P100",
          ballType: "Remove Penalties",
          runs: 100,
          isFour: false,
          isSix: false,
        },
        {
          id: "-P150",
          value: "-P150",
          ballType: "Remove Penalties",
          runs: 150,
          isFour: false,
          isSix: false,
        },
      ],
    },
  ];

  return (
    <BottomSheet {...props}>
      <View alignItems="center" mt={10}>
        <Text variant="mediumText12Black" mb={15}>
          Penalties
        </Text>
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
