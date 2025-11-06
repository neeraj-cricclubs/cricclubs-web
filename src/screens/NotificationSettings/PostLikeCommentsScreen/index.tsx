import { ScrollView, useToast, View, VStack } from "@gluestack-ui/themed";
import { t } from "i18next";
import React, { useEffect, useState } from "react";
import { useSelector } from "react-redux";
import {
  getNotificationPreferencesThunk,
  setNotificationPreferencesThunk,
} from "../../../api/thunks/notificationThunk";
import { AdBanner } from "../../../components/AdComponent/AdBanner";
import CustomButton from "../../../components/CustomButton";
import LoaderComponent from "../../../components/LoaderComponent";
import { OptionSection } from "../../../components/Notifications/OptionSection";
import { ShowToast } from "../../../components/ShowToast";
import { StackParamsList } from "../../../interfaces/NavigationInterface";
import {
  NotificationPreferences,
  PreferenceKey,
} from "../../../interfaces/NotificationInterface";
import { setNotificationPreference } from "../../../store/slices/notificationSlice";
import { dispatch, ReducerState } from "../../../store/store";
import { newDesignColors } from "../../../styles/colors";
import { height, width } from "../../../utils/common";
import { stickyFooterAdUnitId } from "../../../utils/constants";
import { optionsData } from "./PostLikeCommentsScreen.interface";

export const PostLikeCommentsScreen = ({
  navigation,
}: StackParamsList<"PostLikeCommentsScreen">) => {
  const toast = useToast();
  const preferences = useSelector(
    (state: ReducerState) => state.notification.notificationPreferences || []
  );

  const [isLoading, setIsLoading] = useState(true);

  const fetchData = async () => {
    await dispatch(getNotificationPreferencesThunk());
    setIsLoading(false);
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleSelect = (preferenceType: PreferenceKey, newValue: string) => {
    const updatedPreferences = preferences.map((item) =>
      item.preferenceType === preferenceType
        ? { ...item, preferenceValue: newValue }
        : item
    );

    dispatch(setNotificationPreference(updatedPreferences));
  };

  const onClickSubmit = async () => {
    setIsLoading(true);
    const response = await dispatch(
      setNotificationPreferencesThunk({ data: preferences })
    );

    if (response?.payload?.responseState) {
      ShowToast({
        variant: "Success",
        title: t("DATA_UPDATED_SUCCESSFULLY"),
        toast,
      });
    }

    setIsLoading(false);
  };

  return (
    <VStack flex={1} bg={newDesignColors.backgroundColor}>
      {isLoading && (
        <View
          h={height}
          width={width}
          position="absolute"
          zIndex={999}
          bg={newDesignColors.white}
          opacity={0.5}
        >
          <LoaderComponent />
        </View>
      )}
      <ScrollView pt={15} contentContainerStyle={{ marginBottom: 100 }}>
        {optionsData.map(({ title, options, key }) => {
          const currentPref = preferences.find(
            (item: NotificationPreferences) => item.preferenceType === key
          );

          return (
            <OptionSection
              key={key}
              title={title}
              options={options}
              selectedIndex={options.findIndex(
                (o) => o.value === currentPref?.preferenceValue
              )}
              onSelect={(index) => handleSelect(key, options[index].value)}
            />
          );
        })}
      </ScrollView>

      <VStack py={10} bg={newDesignColors.backgroundColor}>
        <CustomButton
          title={t("SAVE")}
          onPress={onClickSubmit}
          pressableStyle={{
            marginHorizontal: 13,
            paddingVertical: 10,
            paddingHorizontal: 20,
            alignSelf: "stretch",
          }}
        />
      </VStack>

      <AdBanner adUnitId={stickyFooterAdUnitId[0].id} />

    </VStack>
  );
};
