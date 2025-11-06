import { Image, ScrollView, Text, View, VStack } from "@gluestack-ui/themed";
import { t } from "i18next";
import React, { useState } from "react";
import { Dimensions, Platform, StyleSheet } from "react-native";
import CustomButton from "../../components/CustomButton";
import ModalComponent from "../../components/ModalComponent";
import { StackParamsList } from "../../interfaces/NavigationInterface";

const screenWidth = Dimensions.get("window").width;

interface DimensionsState {
  width: number;
  height: number | null;
}

export const Strive8Screen = ({
  navigation,
}: StackParamsList<"Strive8Screen">) => {
  const [showModal, setShowModal] = useState<boolean>(false);
  const [dimensions, setDimensions] = useState<DimensionsState>({
    width: screenWidth,
    height: null,
  });

  return (
    <>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: 30 }}
      >
        <VStack style={{ width: dimensions.width }}>
          <Image
            source={{
              uri: "https://strive8-static.s3.ap-south-1.amazonaws.com/App-Strive8.webp",
            }}
            alt=""
            style={[
              styles.image,
              dimensions.height ? { height: dimensions.height } : {},
            ]}
            onLoad={(event) => {
              if (Platform.OS !== "web") {
                const { width, height } = event.nativeEvent.source;
                const scaleFactor = width / screenWidth;
                const imageHeight = height / scaleFactor;

                setDimensions((prev) => ({
                  ...prev,
                  height:
                    imageHeight > Dimensions.get("window").height
                      ? imageHeight
                      : Dimensions.get("window").height,
                }));
              } else {
                setDimensions((prev) => ({
                  ...prev,
                  height: Dimensions.get("window").height,
                }));
              }
            }}
            resizeMode="contain"
          />
        </VStack>
      </ScrollView>
      <View py={13} px={13}>
        <CustomButton
          title={t("ENQUIRY_NOW")}
          pressableStyle={{ width: "100%" }}
          onPress={() =>
            navigation.navigate("Strive8InquiryScreen", { setShowModal })
          }
        />
      </View>

      {showModal && (
        <ModalComponent
          showModal={showModal}
          disableFooter
          onClickOk={() => setShowModal(false)}
          onClose={() => setShowModal(false)}
        >
          <VStack
            my={20}
            flex={1}
            gap={14}
            alignItems="center"
            justifyContent="center"
          >
            <Image
              w={24}
              h={24}
              alt=""
              source={require("../../../assets/icons/Shield-Yes.png")}
            />
            <Text textAlign="center" variant="textMediumSemiBold">
              {t("YOUR_ENQUIRY_SUBMITTED")}
            </Text>
            <Text textAlign="center" variant="mediumText15Primary">
              {t("ORDER_PLACED_SUCCESSFULLY")}
            </Text>
          </VStack>
        </ModalComponent>
      )}
    </>
  );
};

const styles = StyleSheet.create({
  image: {
    width: "100%",
  },
});
