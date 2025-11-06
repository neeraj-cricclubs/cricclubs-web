import React from "react";
import { StatusBar } from "react-native";

export const StatusbarComponent = () => {
  return (
    <StatusBar
      // barStyle="dark-content"
      backgroundColor="transparent"
      translucent={true}
    />
  );
};
