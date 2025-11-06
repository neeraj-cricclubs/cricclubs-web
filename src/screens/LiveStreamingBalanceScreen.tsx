import {
  FlatList,
  HStack,
  Pressable,
  ScrollView,
  Text,
  useToast,
  View,
} from "@gluestack-ui/themed";
import { unwrapResult } from "@reduxjs/toolkit";
import { t } from "i18next";
import React, { useCallback, useEffect, useRef, useState } from "react";
import { Linking } from "react-native";
import { adapty, AdaptyPaywallProduct } from "react-native-adapty";
import { createPaywallView } from "react-native-adapty/dist/ui";
import { useDispatch, useSelector } from "react-redux";
import { liveStreamingPriceInfoThunk } from "../api/thunks/liveStreamingThunk";
import { initiatePaymentForStreaming } from "../api/thunks/streamingBalanceThunk";
import {
  ActionSheetComponent,
  ActionSheetComponentRefProps,
} from "../components/ActionSheetComponent";
import CustomButton from "../components/CustomButton";
import LoaderComponent from "../components/LoaderComponent";
import ModalComponent from "../components/ModalComponent";
import { PaymentLoader } from "../components/PaymentLoader";
import { ShowToast } from "../components/ShowToast";
import {
  LiveStreamingBalanceController,
  PaymentDetails,
} from "../controllers/LiveStreamingBalanceController";
import { StackParamsList } from "../interfaces/NavigationInterface";
import { StreamingPriceInfo } from "../interfaces/StreamingInterface";
import { getStreamBalanceCount } from "../store/selector";
import { setShowModal } from "../store/slices/streamingBalanceSlice";
import { AppDispatch, ReducerState } from "../store/store";
import { newDesignColors } from "../styles/colors";
import { customEvent } from "../utils/analytics/analytics";
import {
  initStreamingBalanceRecharge,
  streamingBalanceRechargeSuccessful,
  streamingBalanceRechargeUnsuccessful,
} from "../utils/analytics/analyticsEvents";
import { getCurrencyToCurrencySymbol } from "../utils/common";

const getLabel = (matches: number) => {
  if (matches == 1) {
    return "1 " + t("MATCH");
  } else if (matches > 1) {
    if (matches == 1000) {
      return t("UNLIMITED_MATCHES");
    } else {
      return matches + " " + t("MATCHES");
    }
  }
};

export const LiveStreamingBalanceScreen = ({
  navigation,
}: StackParamsList<"LiveStreamingBalanceScreen">) => {
  const toast = useToast();
  const dispatch = useDispatch<AppDispatch>();

  const [isLoading, setIsLoading] = useState(true);
  const [selectedPlan, setSelectedPlan] = useState<
    StreamingPriceInfo | undefined
  >();
  const [streamingPriceInfo, setStreamingPriceInfo] = useState<
    StreamingPriceInfo[] | undefined
  >();
  const [isAlertModalOpen, setIsAlertModalOpen] = useState(false);
  const [showActionSheet, setShowActionSheet] = useState(false);
  const [bgLoading, setBgLoading] = useState(false);
  const actionSheetRef = useRef<ActionSheetComponentRefProps>(null);
  const transactionData = useRef<PaymentDetails>();

  const liveStreamingBalanceController = new LiveStreamingBalanceController(
    selectedPlan
  );

  const streamBalance = useSelector(getStreamBalanceCount);
  const showModal = useSelector(
    (state: ReducerState) => state.streamBalance.showModal
  );
  const modalData = useSelector(
    (state: ReducerState) => state.streamBalance.modalData
  );

  const showPaymentLoader = useSelector(
    (state: ReducerState) => state.streamBalance.showLoader
  );

  const getData = async () => {
    const res = unwrapResult(await dispatch(liveStreamingPriceInfoThunk()));
    setStreamingPriceInfo(res?.data);
    setIsLoading(false);
  };

  useEffect(() => {
    customEvent({
      event: "init_streaming_balance_recharge",
      payload: {
        ...initStreamingBalanceRecharge,
      },
    });

    getData();
  }, []);

  const initiatePaymentHandler = useCallback(
    async (product: AdaptyPaywallProduct) => {
      const response = unwrapResult(
        await dispatch(
          initiatePaymentForStreaming({
            amount: product?.price?.amount,
            currency: product?.price?.currencyCode,
            paymentGateway: "GOOGLE_PLAY_STORE",
          })
        )
      );
      if (response.responseState) {
        // responseState `true` means we will have data
        transactionData.current = response.data;
      }
    },
    []
  );

  const onClickBuy = async () => {
    // if (Platform.OS === "android") {

    try {
      const id = "cricclubs_placement_1";
      const paywall = await adapty.getPaywall(id);

      if (paywall.hasViewConfiguration) {
        setBgLoading(true);
        try {
          const view = await createPaywallView(paywall);
          view.present();
          setBgLoading(false);

          let productData: AdaptyPaywallProduct;

          const unsubscribe = view.registerEventHandlers({
            onCloseButtonPress() {
              view.dismiss();
              setBgLoading(false);
            },
            onPurchaseCompleted(profile) {
              if (profile?.type === "success") {
                customEvent({
                  event: "streaming_balance_recharge_successful",
                  payload: { ...streamingBalanceRechargeSuccessful },
                });
                liveStreamingBalanceController?.successCallbackGooglePlay({
                  profileData: profile?.profile,
                  productData,
                  view,
                  transactionData: transactionData.current,
                });
              } else {
                if (profile?.type === "pending") {
                  ShowToast({
                    title: "Payement Pending",
                    toast,
                    variant: "Warning",
                  });
                } else if (profile?.type === "user_cancelled") {
                  ShowToast({
                    title: "Payment Cancelled",
                    toast,
                    variant: "Error",
                  });
                }
              }

              view.dismiss();

              // handle the purchase
            },
            onPurchaseStarted(product) {
              productData = product;
              initiatePaymentHandler(product);

              /***/
            },
            // onPurchaseCancelled(product) { /***/ },
            onPurchaseFailed(error) {
              customEvent({
                event: "streaming_balance_recharge_unsuccessful",
                payload: { ...streamingBalanceRechargeUnsuccessful },
              });
              /***/
            },
            onRestoreCompleted(profile) {
              /***/
            },
            onRestoreFailed(error) {
              /***/
            },
            onProductSelected(productId) {
              /***/
            },
            onRenderingFailed(error) {
              /***/
            },
            onLoadingProductsFailed(error) {
              /***/
            },
            onUrlPress(url) {
              Linking?.openURL(url);
              /* handle url */
            },
            onPaywallClosed() {
              setBgLoading(false);
            },
            onPaywallShown() {
              setBgLoading(false);
            },
          });

          return () => unsubscribe();
        } catch (error) {
          setBgLoading(false);
          console.log({ error });
          ShowToast({
            title: "Error",
            toast,
            description: JSON.stringify(error),
          });
          // handle the error
        }
      } else {
        //use your custom logic
      }
    } catch (error) {
      setBgLoading(false);
      console.log({ error });
    }
    setBgLoading(false);
    // } else {
    //   liveStreamingBalanceController.buyMatches({ selectedPlan });
    // }
  };

  const renderItem = useCallback(
    ({ item, index }) => {
      return (
        <Pressable
          py={15}
          mb={15}
          flex={1}
          gap={2.5}
          borderWidth={1}
          borderRadius={10}
          alignItems="center"
          mr={index % 2 === 0 ? 15 : 0}
          borderColor={
            item?.id === selectedPlan?.id
              ? newDesignColors.orange
              : newDesignColors.borderColor
          }
          bg={
            item?.id === selectedPlan?.id
              ? newDesignColors.ligntOrange
              : newDesignColors.white
          }
          onPress={() => {
            setSelectedPlan(item);
          }}
        >
          <Text variant="semiBoldText15Black">
            {`${getCurrencyToCurrencySymbol(item?.currency)}${item?.amount}`}
          </Text>
          <Text
            maxWidth={130}
            flexWrap="wrap"
            variant={
              item?.id === selectedPlan?.id
                ? "mediumText10Black"
                : "mediumText10Gray"
            }
          >
            {getLabel(item?.noOfMatches)}
          </Text>
        </Pressable>
      );
    },
    [selectedPlan]
  );

  const renderAvaliablePlans = useCallback(({ item, index }) => {
    return (
      <HStack
        gap={10}
        alignItems="center"
        flex={1}
        py={10}
        px={10}
        opacity={
          item?.noOfMatches === 200 || item?.noOfMatches === 1000 ? 0.5 : 1
        }
        borderBottomWidth={
          index !== (streamingPriceInfo?.length ?? 0) - 1 ? 1 : 0
        }
        borderColor={newDesignColors.borderColor}
      >
        <HStack flex={1} alignItems="center" gap={10}>
          <Text variant="semiBoldText12Black" flexWrap="wrap" flex={1}>
            {`${getLabel(item?.noOfMatches)} ${
              item?.noOfMatches === 200 || item?.noOfMatches === 1000
                ? "(Contact Support)"
                : ""
            }`}
          </Text>
        </HStack>
        <Text maxWidth={130} flexWrap="wrap" variant={"semiBoldText12Black"}>
          {`${getCurrencyToCurrencySymbol(item?.currency)}${item?.amount}`}
        </Text>
      </HStack>
    );
  }, []);

  return isLoading ? (
    <LoaderComponent />
  ) : (
    <View flex={1}>
      {bgLoading && <LoaderComponent isFullScreen={true} />}
      <ScrollView mx={13} flex={1} bg={newDesignColors.backgroundColor}>
        <HStack
          py={15}
          px={10}
          mt={10}
          borderWidth={1}
          borderRadius={10}
          alignItems="center"
          bg={newDesignColors.white}
          justifyContent="space-between"
          borderColor={newDesignColors.borderColor}
        >
          <Text variant="cardText">{t("BALANCE")}</Text>
          <Text variant="semiBoldText13Primary">{`${streamBalance} ${t(
            "MATCHES"
          )}`}</Text>
        </HStack>
        {/* <ConditionalRender
          condition={Platform.OS === "android"}
          ifTrue={
            
          }
          ifFalse={
            <View
              py={15}
              px={10}
              mt={10}
              borderWidth={1}
              borderRadius={10}
              bg={newDesignColors.white}
              borderColor={newDesignColors.borderColor}
            >
              <Text mb={15} variant="cardText">
                {TAP_TO_PURCHASE}
              </Text>

              {streamingPriceInfo && (
                <FlatList
                  numColumns={2}
                  data={streamingPriceInfo}
                  renderItem={renderItem}
                />
              )}

              <CustomButton
                disabled={!selectedPlan}
                title={
                  selectedPlan
                    ? `${BUY} (${getCurrencyToCurrencySymbol(
                        selectedPlan?.currency
                      )}${selectedPlan?.amount})`
                    : BUY
                }
                onPress={onClickBuy}
                pressableStyle={{ alignSelf: "stretch" }}
                textStyle={{ textAlign: "center" }}
              />
            </View>
          }
        /> */}

        <Text mt={15} px={5} variant="cardText">
          {t("AVAILABLE_PLANS")}
        </Text>
        <>
          <View
            mt={10}
            borderWidth={1}
            borderRadius={10}
            bg={newDesignColors.white}
            borderColor={newDesignColors.borderColor}
          >
            {streamingPriceInfo && (
              <FlatList
                data={streamingPriceInfo}
                renderItem={renderAvaliablePlans}
              />
            )}
          </View>
          <CustomButton
            title={t("CONTINUE_TO_PURCHASE")}
            onPress={onClickBuy}
            pressableStyle={{ alignSelf: "stretch", marginTop: 15 }}
            textStyle={{ textAlign: "center" }}
          />
        </>

        {/* {selectedPlan?.noOfMatches == 1000 && (
          <View m={20}>
            <Text>{LEAGUE}*</Text>
            <ClubsDropdown boxStyle={{borderWidth: 1}} />
          </View>
        )} */}
      </ScrollView>
      <HStack mx={20} my={10} alignItems="center" flexWrap="wrap">
        <Text variant="textSmallSemiBoldPrimary">
          For any questions, please contact us at
        </Text>
        <Pressable
          onPress={() => Linking.openURL("mailto:support@cricclubs.com")}
        >
          <Text
            variant="textSmallSemiBoldPrimary"
            textDecorationLine="underline"
          >
            support@cricclubs.com
          </Text>
        </Pressable>
      </HStack>

      {showPaymentLoader && (
        <View
          style={{
            position: "absolute",
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            alignItems: "center",
            justifyContent: "center",
            backgroundColor: "rgba(255, 255, 255, 0.4)", // Optional: add a semi-transparent background
          }}
        >
          <PaymentLoader />
        </View>
      )}

      <ActionSheetComponent
        ref={actionSheetRef}
        title={t("SELECT_ATTACHMENTS_SOURCE")}
        actionSheetItems={[
          {
            title: "Google Play Store",
            imageSource: require("../../assets/icons/camera_icon.png"),
            action: () => {
              liveStreamingBalanceController.buyCoinsWithRazorpayINR({
                amount: selectedPlan?.amount,
                currency: selectedPlan?.currency,
                googlePlayStore: true,
                selectedPlan,
              });
            },
          },
        ]}
      />

      {isAlertModalOpen && (
        <ModalComponent
          showModal={isAlertModalOpen}
          onClose={() => {
            setIsAlertModalOpen(false);
          }}
          onClickCancel={() => {}}
          onClickOk={() => {
            setIsAlertModalOpen(false);
          }}
          disableCancelButton={true}
          contentStyle={{ width: "70%" }}
          headerTitle={t("ALERT")}
          showHeaderDivider={true}
        >
          <Text variant="textSemiBold13DotColor" lineHeight={23}>
            {t("PLEASE_CONTACT")}
          </Text>
          <Text variant="textSemiBold13DotColor" lineHeight={23}>
            support@cricclubs.com
          </Text>
        </ModalComponent>
      )}

      {showModal && (
        <ModalComponent
          showModal={showModal}
          onClose={() => {}}
          onClickCancel={() => {}}
          onClickOk={() => {
            dispatch(setShowModal(false));
          }}
          disableCancelButton={true}
          contentStyle={{ width: "70%" }}
          headerTitle={modalData?.modalTitle}
        >
          {/* {modalData.modalTitle && (
            <Text mt={12} variant="textMediumSemiBold">
              {modalData?.modalTitle}
            </Text>
          )} */}
          <Text mt={12}>{modalData?.modalBody}</Text>
        </ModalComponent>
      )}
    </View>
  );
};
