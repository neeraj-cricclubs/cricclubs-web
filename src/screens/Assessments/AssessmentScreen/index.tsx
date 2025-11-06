import { Text, VStack } from "@gluestack-ui/themed";
import { unwrapResult } from "@reduxjs/toolkit";
import { t } from "i18next";
import React, { useEffect, useState } from "react";
import { useSelector } from "react-redux";
import {
  getQuestionsThunk,
  getUserAllResultsThunk,
  validateAssessmentsThunk,
} from "../../../api/thunks/assessmentsThunk";
import { QuizCompletedComponent } from "../../../components/Assessments/QuizCompletedComponent";
import { QuizOption } from "../../../components/Assessments/QuizOption";
import LoaderComponent from "../../../components/LoaderComponent";
import { SubmitButton } from "../../../components/SubmitButton";
import { TimerComponent } from "../../../components/TimerComponent";
import { StackParamsList } from "../../../interfaces/NavigationInterface";
import { dispatch, ReducerState } from "../../../store/store";
import { newDesignColors } from "../../../styles/colors";
import { ParsedQuestion, Question, Results } from "../Assessments.interfaces";

export const AssessmentScreen = ({
  navigation,
}: StackParamsList<"AssessmentScreen">) => {
  const assessment = useSelector(
    (state: ReducerState) => state.assessment.selectedAssessment
  );

  const [isLoading, setIsLoading] = useState(true);
  const [questions, setQuestions] = useState<Question[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedOption, setSelectedOption] = useState<string | null>(null);
  const [answers, setAnswers] = useState<{
    [questionId: number]: string | null;
  }>({});
  const [results, setResults] = useState<Results[]>([]);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [startTime, setStartTime] = useState<number>(Date.now());
  const [removeTimer, setRemoveTimer] = useState(false);

  const currentQuestion = questions[currentIndex];

  // Safe JSON parse
  let parsedQuestion: ParsedQuestion | null = null;
  try {
    parsedQuestion = currentQuestion?.question
      ? JSON.parse(currentQuestion.question)
      : null;
  } catch (err) {
    console.error("Failed to parse question JSON:", err);
  }

  const isLastQuestion = currentIndex === questions.length - 1;
  const buttonTitle = isLastQuestion ? t("SUBMIT") : t("NEXT");

  const options = parsedQuestion
    ? [
        { letter: "A", text: parsedQuestion.optionA },
        { letter: "B", text: parsedQuestion.optionB },
        { letter: "C", text: parsedQuestion.optionC },
        { letter: "D", text: parsedQuestion.optionD },
      ]
    : [];

  const fetchData = async () => {
    setIsLoading(true);
    try {
      if (!assessment?.assessmentQuizId || !assessment?.clubId) {
        console.error("Missing assessment details");
        return;
      }

      const response = await unwrapResult(
        await dispatch(
          getQuestionsThunk({
            assessmentQuizId: assessment.assessmentQuizId,
            clubId: assessment.clubId,
          })
        )
      );

      setQuestions(response?.data || []);
    } catch (error) {
      console.error("Error fetching questions:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const submitAssessment = async () => {
    if (!assessment?.assessmentQuizId || !assessment?.clubId) return;

    const questionId = currentQuestion?.assessmentQuizQuestionsId;
    setIsLoading(true);
    setRemoveTimer(true);

    const timeTakenSeconds = Math.floor((Date.now() - startTime) / 1000);

    try {
      await dispatch(
        validateAssessmentsThunk({
          clubId: assessment.clubId,
          assessmentQuizId: assessment.assessmentQuizId,
          data: {
            assessmnetQuizId: assessment.assessmentQuizId,
            questionAnswerMap:
              Object?.keys(answers ?? {})?.length > 0
                ? {
                    ...answers,
                    [questionId]: selectedOption,
                  }
                : {},
            timeTakenToComplete: timeTakenSeconds / 60,
          },
        })
      );

      const result = await unwrapResult(
        await dispatch(
          getUserAllResultsThunk({
            clubId: assessment.clubId,
            assessmentQuizId: assessment.assessmentQuizId,
          })
        )
      );

      setResults(result?.data || []);
      setIsSubmitted(true);
    } catch (err) {
      console.error("Submission error:", err);
    } finally {
      setIsLoading(false);
    }
  };

  const handleNext = () => {
    const questionId = currentQuestion.assessmentQuizQuestionsId;

    setAnswers((prev) => ({
      ...prev,
      [questionId]: selectedOption,
    }));

    if (!isLastQuestion) {
      setCurrentIndex((prev) => prev + 1);
      setSelectedOption(null);
    } else {
      submitAssessment();
    }
  };

  useEffect(() => {
    setStartTime(Date.now());
    fetchData();
  }, []);

  useEffect(() => {
    navigation.setOptions({
      headerRight: () =>
        !removeTimer ? (
          <TimerComponent
            durationInMinutes={assessment?.timeDuration}
            onTimeUp={submitAssessment}
          />
        ) : null,
    });
  }, [navigation, assessment, removeTimer]);

  // Show loader if data not ready
  if (isLoading || !parsedQuestion || questions.length === 0) {
    return <LoaderComponent />;
  }

  // If quiz is submitted
  if (isSubmitted) {
    const lastResult = results[results.length - 1];
    return (
      <QuizCompletedComponent
        isPass={lastResult?.passOrFail}
        score={lastResult?.noOfCorrectAns}
        totalQuestions={assessment?.noOfQuestions}
      />
    );
  }

  // Main Quiz UI
  return (
    <VStack
      p={15}
      mx={13}
      mt={20}
      borderWidth={1}
      borderRadius={15}
      bg={newDesignColors.white}
      borderColor={newDesignColors.borderColor}
    >
      <Text mb={20} variant="mediumText12Black">
        {currentIndex + 1}. {parsedQuestion.question}
      </Text>

      {options.map((option) => (
        <QuizOption
          key={option.letter}
          label={option.text}
          optionLetter={option.letter}
          isSelected={selectedOption === option.letter}
          onSelect={() => setSelectedOption(option.letter)}
        />
      ))}

      <SubmitButton
        title={buttonTitle}
        onPress={handleNext}
        disabled={!selectedOption}
        textVariant={
          selectedOption ? "mediumText14White" : "mediumText14Primary"
        }
        pressableStyle={{
          marginTop: 35,
          paddingVertical: 12,
          alignSelf: "flex-end",
          paddingHorizontal: 28,
          backgroundColor: newDesignColors?.primaryColor,
          opacity: selectedOption ? 1 : 0.6,
        }}
      />
    </VStack>
  );
};
