import { Pressable, Text, VStack } from "@gluestack-ui/themed";
import { t } from "i18next";
import React from "react";
import { setSkipLoginInStore } from "../../store/slices/LoginSlice";
import { dispatch } from "../../store/store";
import { storeValueForKey } from "../../utils/LocalStorage";

export const SkipLoginComponent = () => {
  return (
    <VStack
      flex={1}
      alignItems="center"
      justifyContent="center"
      //   bg={newDesignColors.white}
    >
      <Pressable
        onPress={() => {
          storeValueForKey("skipLogin", "");
          dispatch(setSkipLoginInStore(false));
        }}
      >
        <Text variant="semiBoldText13Primary">
          {t("PLEASE_CLICK_HERE_TO_LOGIN")}
        </Text>
      </Pressable>
    </VStack>
  );
};
