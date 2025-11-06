import { HStack, Image, Text, VStack } from "@gluestack-ui/themed";
import { t } from "i18next";
import React, { useEffect } from "react";
import { useSelector } from "react-redux";
import { CancelButton } from "../../../components/CancelButton";
import { SubmitButton } from "../../../components/SubmitButton";
import { StackParamsList } from "../../../interfaces/NavigationInterface";
import { setSelectedAssessment } from "../../../store/slices/assessmentsSlice";
import { dispatch, ReducerState } from "../../../store/store";
import { newDesignColors } from "../../../styles/colors";
import { RESOURCE_URL } from "../../../utils/constants";
import { AssessmentInfoRowProps } from "../Assessments.interfaces";

export const AssessmentInstructionsScreen = ({
  navigation,
}: StackParamsList<"AssessmentInstructionsScreen">) => {
  const assessment = useSelector(
    (state: ReducerState) => state.assessment.selectedAssessment
  );

  useEffect(() => {
    return () => dispatch(setSelectedAssessment(undefined));
  }, []);

  return (
    <VStack
      p={15}
      mx={13}
      mt={20}
      borderWidth={1}
      borderRadius={15}
      alignItems="center"
      bg={newDesignColors.white}
      borderColor={newDesignColors.borderColor}
    >
      <Image
        w={60}
        h={60}
        alt=""
        borderRadius={30}
        resizeMode="contain"
        source={
          assessment?.imagePath
            ? { uri: `${RESOURCE_URL}${assessment?.imagePath}` }
            : require("../../../../assets/default/league-profile-cc.png")
        }
      />

      <Text mt={10} mb={5} variant="semiBoldText15Black">
        {assessment?.name}
      </Text>

      <Text textAlign="center" variant="regularText11DotColor">{`${t(
        "QUESTIONS_RELATED_TO_SCORING_RULES"
      )} ${assessment?.name} ${t("LEAGUE")}`}</Text>

      <VStack mt={20} gap={15} alignSelf="flex-start">
        <AssessmentInfoRow
          icon={require("../../../../assets/icons/clipboard-text.png")}
          text={`${assessment?.noOfQuestions} ${t("TOTAL_QUESTIONS")}`}
        />

        <AssessmentInfoRow
          icon={require("../../../../assets/icons/clock.png")}
          text={`${assessment?.timeDuration} ${t("MINS")}`}
        />

        <AssessmentInfoRow
          icon={require("../../../../assets/icons/task.png")}
          text={`${t("SHOULD_SCORE_ATLEAST")} ${
            assessment?.minQuestionsToAnswer
          }`}
        />
      </VStack>

      <HStack mt={50} gap={12} alignItems="center" alignSelf="flex-end">
        <CancelButton
          title={t("CANCEL")}
          textVariant={"mediumText14DotColor"}
          pressableStyle={{
            backgroundColor: newDesignColors.white,
            borderColor: newDesignColors?.dotColor,
          }}
          onPress={() => navigation.goBack()}
        />
        <SubmitButton
          title={t("START")}
          onPress={() => navigation.navigate("AssessmentScreen")}
          textStyle={{ color: newDesignColors.white }}
          textVariant={"mediumText14White"}
        />
      </HStack>
    </VStack>
  );
};

const AssessmentInfoRow: React.FC<AssessmentInfoRowProps> = ({
  icon,
  text,
}) => {
  return (
    <HStack gap={10} alignItems="center">
      <Image w={20} h={20} alt="" source={icon} />
      <Text variant="mediumText12Black">{text}</Text>
    </HStack>
  );
};

export default AssessmentInfoRow;
