import { HStack, Pressable, Text } from "@gluestack-ui/themed";
import { NavigationProp, useNavigation } from "@react-navigation/native";
import React from "react";
import { Platform } from "react-native";
import { useSelector } from "react-redux";
import { AppStackParamList } from "../../routes/AppStack";
import { setIsMultiSportSupportModalOpen } from "../../store/slices/multiSportSupportSlice";
import { dispatch, ReducerState } from "../../store/store";
import { newDesignColors } from "../../styles/colors";
import ModalComponent from "../ModalComponent";

export const MultiSportSupport = () => {
  const navigation = useNavigation<NavigationProp<AppStackParamList>>();

  const showModal = useSelector(
    (state: ReducerState) =>
      state.multiSportSupport.isMultiSportSupportModalOpen
  );

  return (
    showModal && (
      <ModalComponent
        showModal={showModal}
        onClose={() => {
          dispatch(setIsMultiSportSupportModalOpen(false));
        }}
        onClickCancel={() => {}}
        onClickOk={() => {
          dispatch(setIsMultiSportSupportModalOpen(false));
        }}
        disableFooter={true}
        contentStyle={{ width: "70%" }}
        headerTitle={"Old App"}
      >
        <HStack mb={10} alignItems="center">
          <Text variant="mediumText14Black">Please </Text>
          <Pressable
            onPress={() => {
              dispatch(setIsMultiSportSupportModalOpen(false));

              if (Platform.OS !== "web") {
                navigation.navigate("WebViewScreen", {
                  link: "https://app.cricclubs.com/",
                });
              } else if (typeof window !== "undefined") {
                window?.open("https://app.cricclubs.com/", "_blank");
              }
            }}
          >
            <Text
              variant="mediumText14Primary"
              textDecorationLine="underline"
              textDecorationColor={newDesignColors.primaryColor50Opacity}
            >
              click here
            </Text>
          </Pressable>
          <Text variant="mediumText14Black"> to continue.</Text>
        </HStack>
      </ModalComponent>
    )
  );
};
