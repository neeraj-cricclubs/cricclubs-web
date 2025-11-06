import { View } from "@gluestack-ui/themed";
import React from "react";
import { newDesignColors } from "../../styles/colors";
import { AnalyticsCardViewProps } from "./AnalyticsCardView.interfaces";

export const AnalyticsCardView = ({ children }: AnalyticsCardViewProps) => {
  return (
    <View
      borderRadius={10}
      bg={newDesignColors.white}
      style={{
        shadowColor: "#000",
        shadowOffset: { width: 3, height: 2 },
        shadowOpacity: 0.2,
        shadowRadius: 3,
        elevation: 3,
      }}
    >
      {children}
    </View>
  );
};
