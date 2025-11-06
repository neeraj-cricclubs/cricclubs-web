import { HStack, Image, Text, VStack } from "@gluestack-ui/themed";
import { NavigationProp, useNavigation } from "@react-navigation/native";
import { t } from "i18next";
import React from "react";
import { Dimensions } from "react-native";
import { AppStackParamList } from "../../../routes/AppStack";
import { Assessments } from "../../../screens/Assessments/Assessments.interfaces";
import { setSelectedAssessment } from "../../../store/slices/assessmentsSlice";
import { dispatch } from "../../../store/store";
import { newDesignColors } from "../../../styles/colors";
import { RESOURCE_URL } from "../../../utils/constants";
import CustomButton from "../../CustomButton";

interface AssessmentCardProps {
  assessment: Assessments;
}

const windowWidth = Dimensions.get("window").width;

export const AssessmentCard = ({ assessment }: AssessmentCardProps) => {
  const navigation = useNavigation<NavigationProp<AppStackParamList>>();

  return (
    <VStack
      p={15}
      mx={13}
      mb={10}
      flex={1}
      borderRadius={15}
      bg={newDesignColors.white}
      borderWidth={1}
      borderColor={newDesignColors.borderColor}
    >
      <HStack alignItems="center" justifyContent="space-between">
        <HStack alignItems="center">
          <Image
            w={35}
            h={35}
            alt=""
            borderRadius={18}
            resizeMode="contain"
            source={
              assessment?.imagePath
                ? { uri: `${RESOURCE_URL}${assessment?.imagePath}` }
                : require("../../../../assets/default/league-profile-cc.png")
            }
          />
          <VStack mx={10} gap={5} maxWidth={windowWidth - 164}>
            <Text variant="semiBoldMediumText10Black">{assessment?.name}</Text>
            <Text variant="regularText10DotColor">{`Earn digital certificate from ${"CricClubs"}`}</Text>
          </VStack>
        </HStack>

        <CustomButton
          title={t("START")}
          onPress={() => {
            dispatch(setSelectedAssessment(assessment));

            navigation.navigate("AssessmentInstructionsScreen");
          }}
          textVariant="semiBoldText11Primary"
          pressableStyle={{
            borderWidth: 1,
            borderRadius: 8,
            paddingVertical: 8,
            paddingHorizontal: 13,
            backgroundColor: newDesignColors.white,
            borderColor: newDesignColors.primaryColor,
          }}
        />
      </HStack>
    </VStack>
  );
};
