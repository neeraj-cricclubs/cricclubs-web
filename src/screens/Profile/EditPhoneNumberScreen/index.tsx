import {
  FlatList,
  HStack,
  Image,
  Input,
  InputField,
  ScrollView,
  Text,
  useToast,
} from "@gluestack-ui/themed";
import { unwrapResult } from "@reduxjs/toolkit";
import { t } from "i18next";
import React, { useCallback, useEffect, useMemo, useState } from "react";
import { StyleSheet } from "react-native";
import {
  getAllCountriesThunk,
  sendOtpForNewMobileV1Thunk,
} from "../../../api/thunks/profileThunk";
import CustomButton from "../../../components/CustomButton";
import { InfoCardDropdown } from "../../../components/InfoCardDropdown";
import LoaderComponent from "../../../components/LoaderComponent";
import ModalComponent from "../../../components/ModalComponent";
import { Radio } from "../../../components/Radio";
import { SearchComponent } from "../../../components/SearchComponent";
import { ShowToast } from "../../../components/ShowToast";
import { StackParamsList } from "../../../interfaces/NavigationInterface";
import { dispatch } from "../../../store/store";
import { newDesignColors } from "../../../styles/colors";
import { isNumber } from "../../../utils/common";
import { flagImages } from "../../../utils/flagImages";
import { Country } from "./EditPhoneNumberScreen.interface";

const ITEM_HEIGHT = 50;

export const EditPhoneNumberScreen = ({
  navigation,
}: StackParamsList<"EditPhoneNumberScreen">) => {
  const [isLoading, setIsLoading] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [mobileNumber, setMobileNumber] = useState("");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [countries, setCountries] = useState<Country[]>([]);
  const [selectedCountry, setSelectedCountry] = useState<Country | null>(null);
  const [tempSelectedCountry, setTempSelectedCountry] =
    useState<Country | null>(null);

  const toast = useToast();

  const filteredCountries = useMemo(() => {
    if (!searchQuery.trim()) return countries;
    return countries.filter((country) =>
      country.name.toLowerCase().includes(searchQuery.toLowerCase())
    );
  }, [searchQuery, countries]);

  const getData = async () => {
    setIsLoading(true);
    const res = unwrapResult(await dispatch(getAllCountriesThunk()));
    setCountries(res?.data);
    setIsLoading(false);
  };

  useEffect(() => {
    getData();
  }, []);

  const selectedCountryName = useMemo(
    () => selectedCountry?.name || "",
    [selectedCountry]
  );

  const renderItem = useCallback(
    ({ item }: { item: Country }) => {
      const isActive = tempSelectedCountry?.code === item.code;

      return (
        <Radio
          key={item?.code}
          label={item.name}
          isActive={isActive}
          handlePress={() => setTempSelectedCountry(item)}
        />
      );
    },
    [tempSelectedCountry]
  );

  const onClose = useCallback(() => {
    setTempSelectedCountry(selectedCountry);
    setIsModalOpen(false);
  }, [selectedCountry]);

  const onConfirm = useCallback(() => {
    setSelectedCountry(tempSelectedCountry);
    setIsModalOpen(false);
  }, [tempSelectedCountry]);

  const onClickSendOtp = async () => {
    setIsLoading(true);

    const res = unwrapResult(
      await dispatch(
        sendOtpForNewMobileV1Thunk({
          countryCode: selectedCountry?.code || "",
          mobileNumber,
        })
      )
    );

    if (res?.responseState) {
      navigation.navigate("ProfileOtpScreen", {
        mobileNumber,
        type: "phone",
        countryCode: selectedCountry?.code,
      });
      ShowToast({ title: res?.data, variant: "Success", toast });
    } else {
      ShowToast({ title: res?.errorMessage, variant: "Error", toast });
    }

    setIsLoading(false);
  };

  return isLoading ? (
    <LoaderComponent />
  ) : (
    <ScrollView style={styles.container} keyboardShouldPersistTaps="handled">
      <InfoCardDropdown
        title={t("SELECT_COUNTRY")}
        value={selectedCountryName}
        onPress={() => {
          setTempSelectedCountry(selectedCountry);
          setIsModalOpen(true);
        }}
      />

      <HStack
        h={53}
        mt={10}
        px={15}
        borderWidth={1}
        borderRadius={15}
        bg={newDesignColors.white}
        borderColor={newDesignColors.borderColor}
      >
        {selectedCountry && (
          <HStack gap={10} alignItems="center">
            <Image
              w={24}
              h={24}
              alt=""
              source={flagImages?.[selectedCountry?.code]}
            />
            <Text>+{selectedCountry?.mobileCode}</Text>
          </HStack>
        )}

        <Input
          m={0}
          p={0}
          variant={"semiBoldText11Black"}
          borderWidth={0}
          flex={1}
        >
          <InputField
            paddingHorizontal={0}
            paddingVertical={0}
            value={mobileNumber}
            placeholder={t("ENTER_YOUR_PHONE_NUMBER")}
            onChangeText={(e) => {
              if (isNumber(e?.charAt(e?.length - 1))) setMobileNumber(e);
            }}
            keyboardType="number-pad"
          />
        </Input>
      </HStack>

      <ModalComponent
        showModal={isModalOpen}
        onClickCancel={onClose}
        onClickOk={onConfirm}
        onClose={onClose}
        contentStyle={styles.modalContent}
        headerTitle={t("SELECT_COUNTRY")}
      >
        <SearchComponent
          placeholder={t("SEARCH")}
          searchQuery={searchQuery}
          setSearchQuery={setSearchQuery}
        />
        {isModalOpen && (
          <FlatList
            data={filteredCountries}
            renderItem={renderItem}
            keyExtractor={(item) => item.code}
            initialNumToRender={10}
            maxToRenderPerBatch={20}
            windowSize={10}
            removeClippedSubviews
            getItemLayout={(data, index) => ({
              length: ITEM_HEIGHT,
              offset: ITEM_HEIGHT * index,
              index,
            })}
          />
        )}
      </ModalComponent>

      <CustomButton
        title={t("SEND_OTP")}
        onPress={onClickSendOtp}
        pressableStyle={{ marginTop: 20 }}
      />
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingTop: 10,
    paddingHorizontal: 13,
  },
  modalContent: { maxHeight: "55%" },
});
