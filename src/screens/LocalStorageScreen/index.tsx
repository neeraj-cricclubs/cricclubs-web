import {
  Accordion,
  AccordionContent,
  AccordionHeader,
  AccordionItem,
  AccordionTrigger,
  Divider,
  HStack,
  Image,
  Pressable,
  ScrollView,
  Text,
  VStack,
} from "@gluestack-ui/themed";
import { t } from "i18next";
import React, { useEffect, useRef, useState } from "react";
import { Dimensions } from "react-native";
import { useSelector } from "react-redux";
import { AdBanner } from "../../components/AdComponent/AdBanner";
import CustomButton from "../../components/CustomButton";
import LoaderComponent from "../../components/LoaderComponent";
import ModalComponent from "../../components/ModalComponent";
import { LocalStorageController } from "../../controllers/localStorageController";
import { setShowLocalStorageInfo } from "../../store/slices/localStorageSlice";
import { dispatch, ReducerState } from "../../store/store";
import { newDesignColors } from "../../styles/colors";
import { stickyFooterAdUnitId } from "../../utils/constants";
import { removeStoredValue } from "../../utils/LocalStorage";
import { triggerForceUpdateForCreateBall } from "../../utils/perf-improvement/forceUpdate/triggerForceUpdate";
import { MatchData } from "./LocalStorageScreen.interface";

const windowWidth = Dimensions.get("window").width;

export const LocalStorageScreen = () => {
  const localStorageController = new LocalStorageController();

  const showLocalStorageInfo = useSelector(
    (state: ReducerState) => state.localStorage.showLocalStorageInfo
  );
  const netInfo = useSelector(
    (state: ReducerState) => state.netInfo.isConnected
  );

  const [isLoading, setIsLoading] = useState(true);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [localMatchesData, setLocalMatchesData] = useState<
    Record<string, MatchData>
  >({});

  const selectedMatchRef = useRef<any>(null);

  useEffect(() => {
    (async () => {
      setIsLoading(true);

      const data = await localStorageController.getLocalStorage();
      setLocalMatchesData(data);

      setIsLoading(false);
      triggerForceUpdateForCreateBall();
    })();
  }, [netInfo]);

  const handleOnChange = (data: string[]) => {
    if (data?.length > 0) {
      localStorageController.getMatchDetails(localMatchesData?.[data?.[0]]);
    }
  };

  if (isLoading) {
    return <LoaderComponent />;
  }

  return Object.keys(localMatchesData).length === 0 ? (
    <>
      <VStack
        px={13}
        flex={1}
        alignItems="center"
        justifyContent="center"
        bg={newDesignColors.white}
      >
        <Text textAlign="center" variant="mediumText13Grey1">
          {t("YOU_DO_NOT_HAVE_ANY_MATCHES_SCORED_OFFLINE")}
        </Text>

        {showLocalStorageInfo && (
          <ModalComponent
            disableCancelButton
            headerTitle={t("LOCAL_STORAGE_INFO")}
            showModal={showLocalStorageInfo}
            onClose={() => dispatch(setShowLocalStorageInfo(false))}
            onClickOk={() => dispatch(setShowLocalStorageInfo(false))}
            onClickCancel={() => dispatch(setShowLocalStorageInfo(false))}
          >
            <Text variant="mediumText13Grey1">
              {t("LOCAL_STORAGE_INFO_MODAL_TEXT")}
            </Text>
          </ModalComponent>
        )}
      </VStack>
      <AdBanner adUnitId={stickyFooterAdUnitId[0].id} />
    </>
  ) : (
    <>
      <ScrollView>
        <VStack px={16} py={15} bg={newDesignColors.secondaryColor}>
          <Text variant="semiBoldText12Black">{t("MATCHES_DATA")}</Text>
        </VStack>

        <Accordion
          mt={18}
          gap={18}
          width="100%"
          type="multiple"
          shadowRadius={0}
          shadowOpacity={0}
          isDisabled={false}
          isCollapsible={true}
          shadowColor="transparent"
          bg={newDesignColors.backgroundColor}
          shadowOffset={{ width: 0, height: 0 }}
          onValueChange={handleOnChange}
        >
          {Object.entries(localMatchesData).map(([key, item]) => {
            return (
              <AccordionItem
                mx={13}
                key={key}
                rounded={15}
                value={`${key}`}
                bg={newDesignColors.white}
              >
                <AccordionHeader px={15}>
                  <AccordionTrigger px={0} py={0}>
                    {({ isExpanded }) => {
                      return (
                        <HStack py={10} alignItems="center">
                          <HStack
                            mr={28}
                            flex={1}
                            alignItems="center"
                            justifyContent="space-between"
                          >
                            <VStack
                              py={5}
                              px={15}
                              rounded={150}
                              bg={newDesignColors.primaryColor}
                            >
                              <Text variant="mediumText10White">
                                {item?.matchDate}
                              </Text>
                            </VStack>

                            <Text
                              variant="textSemiBoldMedium"
                              maxWidth={windowWidth - 230}
                              numberOfLines={1}
                            >
                              {item?.teamOneName} VS {item?.teamTwoName}
                            </Text>

                            <Pressable
                              onPress={() => {
                                selectedMatchRef.current = item;
                                setShowDeleteModal(true);
                              }}
                            >
                              <Image
                                w={19}
                                h={19}
                                alt=""
                                source={require("../../../assets/icons/bin.png")}
                              />
                            </Pressable>
                          </HStack>

                          {isExpanded ? (
                            <Image
                              w={19}
                              h={19}
                              alt=""
                              source={require("../../../assets/icons/arrowCircleUpFilled.png")}
                            />
                          ) : (
                            <Image
                              w={19}
                              h={19}
                              alt=""
                              source={require("../../../assets/icons/arrowCircleDownFilled.png")}
                            />
                          )}
                        </HStack>
                      );
                    }}
                  </AccordionTrigger>
                </AccordionHeader>
                <AccordionContent pb={10}>
                  <Divider mb={14} h={1} bg={newDesignColors.dotColor} />
                  <HStack gap={7} alignItems="center" justifyContent="center">
                    <CustomButton
                      suffix={
                        <Image
                          w={13}
                          h={13}
                          alt=""
                          tintColor={newDesignColors.white}
                          source={require("../../../assets/icons/upload_icon.png")}
                        />
                      }
                      pressableStyle={{
                        paddingVertical: 5,
                        paddingHorizontal: 15,
                      }}
                      title={t("UPLOAD")}
                      loading={false}
                      onPress={async () => {
                        setIsLoading(true);
                        await localStorageController.uploadData();
                        setIsLoading(false);
                      }}
                    />
                    <CustomButton
                      suffix={
                        <Image
                          w={13}
                          h={13}
                          alt=""
                          tintColor={newDesignColors.white}
                          source={require("../../../assets/icons/shareWhite.png")}
                        />
                      }
                      pressableStyle={{
                        paddingVertical: 5,
                        paddingHorizontal: 15,
                      }}
                      title={t("SHARE")}
                      loading={false}
                      onPress={() => {
                        localStorageController.shareData({ matchData: item });
                      }}
                    />
                  </HStack>
                </AccordionContent>
              </AccordionItem>
            );
          })}
        </Accordion>
        {showLocalStorageInfo && (
          <ModalComponent
            disableCancelButton
            rightButtonTitle={t("OK")}
            headerTitle={t("LOCAL_STORAGE_INFO")}
            showModal={showLocalStorageInfo}
            onClose={() => dispatch(setShowLocalStorageInfo(false))}
            onClickOk={() => dispatch(setShowLocalStorageInfo(false))}
            onClickCancel={() => dispatch(setShowLocalStorageInfo(false))}
          >
            <Text variant="mediumText13Grey1">
              {t("LOCAL_STORAGE_INFO_MODAL_TEXT")}
            </Text>
          </ModalComponent>
        )}
        {showDeleteModal && (
          <ModalComponent
            rightButtonTitle={t("OK")}
            headerTitle={t("DELETE_LOCAL_DATA")}
            showModal={showDeleteModal}
            onClose={() => setShowDeleteModal(false)}
            onClickOk={async () => {
              const selectedMatch = selectedMatchRef.current;
              const storageKey = `match-${selectedMatch?.clubId}-${selectedMatch?.matchId}save-balls`;

              // Remove from localMatchesData
              setLocalMatchesData((prev) => {
                const updatedData = { ...prev };
                delete updatedData[storageKey];
                return updatedData;
              });

              await removeStoredValue(storageKey);

              setShowDeleteModal(false);
            }}
            onClickCancel={() => setShowDeleteModal(false)}
          >
            <Text variant="mediumText13Grey1">
              {t("ARE_YOU_SURE_TO_DELETE_THE_BALL")}
            </Text>
          </ModalComponent>
        )}
      </ScrollView>
      <AdBanner style={{ backgroundColor: newDesignColors.white }} adUnitId={stickyFooterAdUnitId[0].id} />
    </>
  );
};
