import {
  HStack,
  Image,
  Pressable,
  Text,
  useToast,
  VStack,
} from "@gluestack-ui/themed";
import { unwrapResult } from "@reduxjs/toolkit";
import { FormikProps } from "formik";
import { t } from "i18next";
import React, { useState } from "react";
import { Platform } from "react-native";
import SimCardsManagerModule from "react-native-sim-cards-manager";
import * as Yup from "yup";
import { strive8Thunk } from "../../api/thunks/strive8Thunk";
import { CheckBox } from "../../components/CheckBox";
import { ConditionalRender } from "../../components/ConditionalRender";
import { FloatingInput } from "../../components/FloatingInput";
import { FormComponent } from "../../components/FormComponent";
import { FormLabel } from "../../components/FormComponent/FormLabel";
import LoaderComponent from "../../components/LoaderComponent";
import ModalComponent from "../../components/ModalComponent";
import { ShowToast } from "../../components/ShowToast";
import { StackParamsList } from "../../interfaces/NavigationInterface";
import { dispatch } from "../../store/store";
import { newDesignColors } from "../../styles/colors";
import { isNumber } from "../../utils/common";

export interface MobileNumbersData {
  carrierName: string;
  displayName: string;
  isDataRoaming: number;
  isNetworkRoaming: number;
  isoCountryCode: string;
  mobileCountryCode: number;
  mobileNetworkCode: number;
  phoneNumber: string;
  simSerialNumber: string;
  simSlotIndex: number;
  subscriptionId: number;
}

const validationSchema = Yup.object().shape({
  name: Yup.string().required("First Name is required"),
  email: Yup.string().required("Email is required"),
  deliveryTimeline: Yup.string().required("Timeline is required"),
  quantity: Yup.string().required("Quantity is required"),
  otherRequirements: Yup.string(),
});

const productOptions = [
  t("ONLY_JERSEYS"),
  t("JERSEY_TROUSERS"),
  t("ONLY_TROUSERS"),
  t("CRICKET_BATS"),
  t("CRICKET_BALLS"),
  t("CAPS_HATS"),
  t("OTHER"),
];

export const Strive8InquiryScreen = ({
  navigation,
  route,
}: StackParamsList<"Strive8InquiryScreen">) => {
  const toast = useToast();

  const { setShowModal: setSuccessModal } = route?.params || {};

  const [isLoading, setIsLoading] = useState(false);
  const [values, setValues] = useState<FormikProps>();
  const [deviceMobileNumbers, setDeviceMobileNumbers] = useState<
    MobileNumbersData[]
  >([]);
  const [selectedMobileNumber, setSelectedMobileNumber] = useState("");
  const [selectedProducts, setSelectedProducts] = useState<string[]>([]);
  const [productInputs, setProductInputs] = useState<{ [key: string]: string }>(
    {}
  );
  const [showModal, setShowModal] = useState(false);
  const [showError, setShowError] = useState(false);
  const [isButtonDisabled, setIsButtonDisabled] = useState(false);

  const handleProductToggle = (product: string) => {
    setSelectedProducts((prev) => {
      const isSelected = prev.includes(product);
      const updated = isSelected
        ? prev.filter((item) => item !== product)
        : [...prev, product];

      // Update productInputs accordingly
      setProductInputs((prevInputs) => {
        const updatedInputs = { ...prevInputs };

        if (isSelected) {
          // Remove quantity if unselected
          delete updatedInputs[product];
        } else if (!updatedInputs[product]) {
          // Set default quantity to "1" on first selection
          updatedInputs[product] = "1";
        }

        return updatedInputs;
      });

      return updated;
    });
  };

  const handleInputChange = (product: string, value: string) => {
    if (isNumber(value?.[value?.length - 1]))
      setProductInputs((prev) => ({ ...prev, [product]: value }));
  };

  const onClickSubmit = async () => {
    // Validate mobile number and products before API call
    if (!selectedMobileNumber) {
      setShowError(true);
      return;
    }

    if (selectedProducts.length === 0) {
      setShowError(true);
      return;
    }

    setIsLoading(true);

    const data = {
      name: values?.name,
      email: values?.email,
      phoneNumber: selectedMobileNumber,
      products: selectedProducts,
      deliveryTimeline: values?.deliveryTimeline,
      quantity: values?.quantity,
      otherRequirements: values?.otherRequirements,
    };

    const res = await unwrapResult(await dispatch(strive8Thunk({ data })));

    if (res?.responseState) {
      setSuccessModal?.(true);
      navigation.goBack();
    } else {
      ShowToast({ title: res?.errorMessage, variant: "Error", toast });
      setIsButtonDisabled(false);
    }

    setIsLoading(false);
  };

  const _onPhoneNumberPressed = async () => {
    try {
      await SimCardsManagerModule.getSimCardsNative()
        .then((array: Array<any>) => {
          if (array.length > 0 && array?.[0]?.phoneNumber) {
            setDeviceMobileNumbers(array);
            setShowModal(true);
          }
        })
        .catch((error) => {
          console.log({ error });
        });
    } catch (error) {
      console.log(JSON.stringify(error));
    }
  };

  return (
    <ConditionalRender
      condition={isLoading}
      ifTrue={<LoaderComponent />}
      ifFalse={
        <VStack flex={1}>
          <FormComponent
            validationSchema={validationSchema}
            initialValues={{
              name: "",
              email: "",
              deliveryTimeline: "in_a_week",
              quantity: "",
              otherRequirements: "",
            }}
            onValuesChange={setValues}
            formConfig={[
              {
                type: "textInput",
                identifier: "name",
                label: t("FULL_NAME"),
              },
              {
                type: "textInput",
                identifier: "email",
                label: t("EMAIL"),
              },
              {
                type: "empty",
                render: (
                  <VStack>
                    <FloatingInput
                      required
                      label={t("MOBILE")}
                      value={selectedMobileNumber}
                      onChange={(e) => {
                        const cleaned = e.replace(/[^0-9+() ]/g, "");
                        setSelectedMobileNumber(cleaned);
                      }}
                      onClick={() => {
                        if (Platform.OS === "android") _onPhoneNumberPressed();
                      }}
                    />
                    {showError && selectedMobileNumber?.length == 0 && (
                      <Text variant="regularText10Red" pl={10} mt={5}>
                        Phone Number is required
                      </Text>
                    )}
                  </VStack>
                ),
              },
              {
                type: "empty",
                render: (
                  <VStack>
                    <VStack
                      borderWidth={1}
                      bg={newDesignColors.white}
                      py={10}
                      px={15}
                      borderRadius={15}
                      borderColor={newDesignColors.borderColor}
                    >
                      <FormLabel
                        title={t("WHAT_ARE_YOU_LOOKING_FOR")}
                        required={true}
                        style={{ marginBottom: 10 }}
                      />
                      {productOptions.map((option) => (
                        <VStack key={option} pb={"$3"}>
                          <CheckBox
                            label={option}
                            checked={selectedProducts.includes(option)}
                            onPress={() => handleProductToggle(option)}
                            style={{ paddingBottom: 0 }}
                          />
                          {/* {selectedProducts.includes(option) && (
                            <FloatingInput
                              label={
                                selectedProducts.includes(option) &&
                                option === "Other"
                                  ? t("PLEASE_SPECIFY")
                                  : `Quantity for ${option}`
                              }
                              keyboardType={
                                selectedProducts.includes(option) &&
                                option === "Other"
                                  ? "default"
                                  : "numeric"
                              }
                              value={productInputs[option] || ""}
                              onChange={(text) =>
                                handleInputChange(option, text)
                              }
                              contentStyle={{ marginTop: 5 }}
                            />
                          )} */}
                        </VStack>
                      ))}
                    </VStack>
                    {showError && selectedProducts?.length == 0 && (
                      <Text variant="regularText10Red" pl={10} mt={5}>
                        Product is required
                      </Text>
                    )}
                  </VStack>
                ),
              },
              {
                type: "textInput",
                label: t("QUANTITY"),
                identifier: "quantity",
                required: false,
              },
              {
                type: "radio",
                identifier: "deliveryTimeline",
                label: t("HOW_SOON_DO_YOU_NEED_THEM"),
                options: [
                  { id: "in_a_week", value: t("IN_A_WEEK") },
                  {
                    id: "in_a_month",
                    value: t("IN_A_MONTH"),
                  },
                  {
                    id: "later",
                    value: t("LATER"),
                  },
                ],
              },
              {
                type: "textarea",
                identifier: "otherRequirements",
                label: t("ANY_OTHER_REQUIREMENTS"),
                required: false,
              },
            ]}
            onSubmit={onClickSubmit}
            isButtonDisabled={isButtonDisabled}
            setIsButtonDisabled={setIsButtonDisabled}
          />
          {showModal && (
            <ModalComponent
              disableFooter
              hideCloseIcon
              showModal={showModal}
              onClose={() => setShowModal(false)}
              onClickCancel={() => setShowModal(false)}
              contentStyle={{ borderRadius: 0 }}
            >
              <Text>Continue with</Text>

              {deviceMobileNumbers?.map((item, index) => (
                <Pressable
                  onPress={() => {
                    setSelectedMobileNumber(item?.phoneNumber);
                    setShowModal(false);
                  }}
                >
                  <HStack mt={14} gap={10} alignItems="center">
                    <VStack
                      w={35}
                      h={35}
                      borderRadius={18}
                      alignItems="center"
                      justifyContent="center"
                      bg={newDesignColors.grey3}
                    >
                      <Image
                        w={20}
                        h={20}
                        alt=""
                        tintColor={newDesignColors.white}
                        source={require("../../../assets/icons/phone.png")}
                      />
                    </VStack>
                    <Text>{item?.phoneNumber}</Text>
                  </HStack>
                </Pressable>
              ))}

              <Pressable onPress={() => setShowModal(false)}>
                <Text mt={16} variant="mediumText13Primary">
                  None of the above
                </Text>
              </Pressable>
            </ModalComponent>
          )}
        </VStack>
      }
    />
  );
};
