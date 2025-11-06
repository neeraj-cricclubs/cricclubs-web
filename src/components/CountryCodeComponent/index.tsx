import { HStack, Image, Pressable, Text, VStack } from "@gluestack-ui/themed";
import React, { memo, useCallback, useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import { ViewStyle } from "react-native";
import { TextVariants } from "../../../config/variants";
import { SelectModalComponent } from "../../components/SelectModalComponent";
import { IdValue } from "../../interfaces/ScoringInterface";
import { Country } from "../../screens/Profile/EditPhoneNumberScreen/EditPhoneNumberScreen.interface";
import { newDesignColors } from "../../styles/colors";
import { flagImages } from "../../utils/flagImages";

export interface CountrySelectValue {
  id: string; // country code
  value: string; // country name
  mobileCode: string; // mobile code
}

export interface CountryCodeComponentProps {
  error?: string;
  countries: Country[];
  containerStyle?: ViewStyle;
  textVariant?: TextVariants;
  selectedCountry?: CountrySelectValue;
  onSelect: (country?: CountrySelectValue) => void;
  style?: ViewStyle;
}

export const CountryCodeComponent = memo(
  ({
    error,
    onSelect,
    countries = [],
    containerStyle,
    textVariant = "mediumText12Grey1",
    selectedCountry: propSelectedCountry,
    style,
  }: CountryCodeComponentProps) => {
    const { t } = useTranslation();

    const [isCountryModalOpen, setIsCountryModalOpen] = useState(false);

    // useEffect(() => {
    //     if (countries?.length && !propSelectedCountry) {
    //         const defaultCountry = {
    //             id: countries[0]?.code,
    //             value: countries[0]?.name,
    //             mobileCode: countries[0]?.mobileCode
    //         };
    //         onSelect(defaultCountry);
    //     }
    // }, [countries, onSelect, propSelectedCountry])

    const modalData = useMemo(
      () =>
        countries?.map((item) => ({
          id: item.code,
          value: item.name,
        })),
      [countries]
    );

    const onClickOk = useCallback(
      (country: IdValue) => {
        const selected = countries.find((item) => item.code === country.id);
        if (selected) {
          const countryData: CountrySelectValue = {
            id: selected.code,
            value: selected.name,
            mobileCode: selected.mobileCode,
          };
          onSelect(countryData);
        }
        setIsCountryModalOpen(false);
      },
      [countries, onSelect]
    );

    const onClickCancel = useCallback(() => {
      setIsCountryModalOpen(false);
    }, []);

    return (
      <VStack mb={26} style={style}>
        <Pressable
          h={60}
          px={16}
          borderWidth={1}
          borderRadius={15}
          justifyContent="center"
          bg={newDesignColors.grey2}
          borderColor={newDesignColors.borderColor} // Red border when error
          onPress={() => setIsCountryModalOpen(true)}
          style={containerStyle}
        >
          <HStack alignItems="center" justifyContent="space-between">
            {propSelectedCountry ? (
              <HStack gap={11} alignItems="center">
                <Image
                  h={24}
                  w={24}
                  alt=""
                  source={
                    flagImages?.[
                      propSelectedCountry.id as keyof typeof flagImages
                    ]
                  }
                />
                <Text variant={"mediumText12Black"}>
                  {`${propSelectedCountry.value} (+${propSelectedCountry.mobileCode})`}
                </Text>
              </HStack>
            ) : (
              <HStack alignItems="center">
                <Text variant={textVariant}>{t("SELECT_COUNTRY")}</Text>
                <Text variant="mediumText9Red">{"*"}</Text>
              </HStack>
            )}
            <Image
              h={18}
              w={18}
              alt=""
              source={require("../../../assets/icons/arrow_drop_down.png")}
            />
          </HStack>
        </Pressable>

        {/* Error message positioned right after the input */}
        {error && (
          <Text variant="regularText10Red" pl={10} mt={5}>
            {error}
          </Text>
        )}

        {isCountryModalOpen && (
          <SelectModalComponent
            data={modalData}
            onClickOk={onClickOk}
            value={
              propSelectedCountry
                ? {
                    id: propSelectedCountry.id,
                    value: propSelectedCountry.value,
                  }
                : undefined
            }
            onClose={onClickCancel}
            onClickCancel={onClickCancel}
            showModal={isCountryModalOpen}
            headerTitle={t("SELECT_COUNTRY")}
            contentStyle={{ width: "70%", maxHeight: "45%" }}
          />
        )}
      </VStack>
    );
  }
);
