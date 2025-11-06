import {
  HStack,
  Image,
  Pressable,
  ScrollView,
  Text,
  Textarea,
  TextareaInput,
  View,
  VStack,
} from "@gluestack-ui/themed";
import { t } from "i18next";
import React, { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { CancelButton } from "../../components/CancelButton";
import { CheckBox } from "../../components/CheckBox";
import { ConditionalRender } from "../../components/ConditionalRender";
import { Dropdown } from "../../components/Dropdown";
import LoaderComponent from "../../components/LoaderComponent";
import { SubmitButton } from "../../components/SubmitButton";
import { CricketController } from "../../controllers/CricketController";
import { StackParamsList } from "../../interfaces/NavigationInterface";
import {
  getCurrentInningBalls,
  getLiveMatchDetails,
} from "../../store/selector";
import { setSelectedComment } from "../../store/slices/commentSlice";
import { AppDispatch, ReducerState } from "../../store/store";
import { colors, newDesignColors } from "../../styles/colors";
import {
  ACTION_LOGS,
  addActionsBeforeBallSave,
} from "../../utils/actionsBeforeBallUtils";
import { excuteFunction } from "../../utils/cricketUtils";
import { commentsList } from "./AddCommentScreen.helpers";
import { triggerForceUpdateForCreateBall } from "../../utils/perf-improvement/forceUpdate/triggerForceUpdate";
import { glDispatch, useGlSelector } from "../../utils/perf-improvement/gl-redux/gl-redux";

export const AddCommentsScreen = ({
  navigation,
}: StackParamsList<"Select Comment">) => {
  const [checked, setChecked] = useState<boolean>(false);
  const [isFocused, setIsFocused] = useState<boolean>(false);
  const [comment, setComment] = useState<string>("");
  const [showError, setShowError] = useState<boolean>(false);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [isTypingStarted, setIsTypingStarted] = useState<boolean>(false);

  const cricketController = new CricketController();

  const dispatch = useDispatch<AppDispatch>();

  const selectedComment = useGlSelector(
    (state: ReducerState) => state.comment?.selectedComment
  );
  const currentInningBalls = useGlSelector(getCurrentInningBalls);
  const matchData = useGlSelector(getLiveMatchDetails);

  useEffect(() => {
    setComment(selectedComment);
  }, [selectedComment]);

  const onClickHandleSave = async () => {
    excuteFunction({
      callback: async () => {
        setIsLoading(true);
        if (comment) {
          setShowError(false);
          addActionsBeforeBallSave(ACTION_LOGS.COMMENT_SAVE(comment));

          if (checked) {
            await cricketController.createBall({
              ballType: "No Count Ball",
              ballRequestFrom: "matchLevelComment",
              comment: comment,
            });
          } else {
            const lastBallObject = {
              ...currentInningBalls[currentInningBalls?.length - 1],
            };

            lastBallObject.comment = comment;
            lastBallObject.isSaved = false;

            await cricketController.saveBallsInSever([lastBallObject]);

            // const currentInningBallsAfterDeletingLastBall =
            //   currentInningBalls.slice(0, -1);

            // currentInningBallsAfterDeletingLastBall.push(lastBallObject);

            // glDispatch(
            //   setCurrentInningsBalls(currentInningBallsAfterDeletingLastBall),
            // );
          }
          // await glDispatch(
          //   getBallsThunk({
          //     clubId: selectedFixtureDetails?.clubId,
          //     matchId: selectedFixtureDetails?.matchId,
          //   }),
          // );

          // cricketController.calculateCurrentInningsData();

          navigation.goBack();
          glDispatch(setSelectedComment(""));
        } else {
          setShowError(true);
        }
        setIsLoading(false);

        triggerForceUpdateForCreateBall();
      },
    });
  };

  const renderComment = (data: string[]) => {
    return data?.map((item, index) => (
      <Pressable
        onPress={() => {
          setComment(item);
        }}
        borderBottomWidth={index !== data?.length - 1 ? 1 : 0}
        bg={
          comment === item
            ? newDesignColors.highlightedTextColor
            : newDesignColors.white
        }
        key={`comment_${index + 1}`}
        borderBottomColor={newDesignColors.borderColor}
        borderBottomLeftRadius={index === data?.length - 1 ? 10 : 0}
        borderBottomRightRadius={index === data?.length - 1 ? 10 : 0}
        zIndex={99}
      >
        <Text
          variant="mediumTextDotColor"
          lineHeight={20}
          p={10}
          color={
            comment === item ? newDesignColors.black : newDesignColors.dotColor
          }
        >
          {item}
        </Text>
      </Pressable>
    ));
  };

  const CommentSuggestions = () => {
    const filteredComments = commentsList
      ?.map((comment) => comment.data)
      ?.flat()
      ?.filter(
        (item) =>
          comment !== "" &&
          item?.toLowerCase()?.includes(comment?.toLowerCase())
      );

    return (
      <View
        position="absolute"
        w={"100%"}
        top={"110%"}
        zIndex={99999}
        borderBottomLeftRadius={10}
        borderBottomRightRadius={10}
        borderTopWidth={1}
        borderTopColor={newDesignColors.borderColor}
        style={{
          shadowColor: "#000",
          shadowOffset: { width: 3, height: 2 },
          shadowOpacity: 0.2,
          shadowRadius: 3,
          elevation: 10,
        }}
      >
        <ConditionalRender
          condition={filteredComments?.length > 0}
          ifTrue={renderComment(filteredComments)}
          ifFalse={
            <Text
              p={19}
              bg={newDesignColors.white}
              variant="mediumTextDotColor"
              textAlign="center"
            >
              {"No Results Found"}
            </Text>
          }
        />
      </View>
    );
  };

  return (
    <ConditionalRender
      condition={isLoading}
      ifTrue={<LoaderComponent />}
      ifFalse={
        <View flex={1} bg={newDesignColors.backgroundColor} px={13} py={10}>
          <ScrollView flex={0.8} keyboardShouldPersistTaps={"handled"}>
            {/* <LastBallDescription /> */}
            <VStack bg={newDesignColors.white} py={12} zIndex={9999}>
              <Text variant="mediumText11DotColor" pl={12}>
                {t("COMMENTS")}
              </Text>
              <Textarea
                borderWidth={2}
                borderColor={isFocused ? colors.dividerColor2 : colors.white}
                bg={newDesignColors.white}
              >
                <TextareaInput
                  value={comment}
                  color={colors.textColor1}
                  placeholder={t("WRITE_HERE")}
                  fontSize={12}
                  placeholderTextColor={newDesignColors.black}
                  onFocus={() => {
                    setIsFocused(true);
                    setIsTypingStarted(false);
                  }}
                  onBlur={() => {
                    setIsFocused(false);
                    setIsTypingStarted(false);
                  }}
                  onChangeText={(e) => {
                    setComment(e);
                    setIsTypingStarted(true);
                  }}
                />
              </Textarea>
              {showError && (
                <Text mx={12} color={colors.error}>
                  {t("PLEASE_ENTER_COMMENTS")}
                </Text>
              )}
              {isFocused && isTypingStarted && <CommentSuggestions />}
            </VStack>
            <View py={15}>
              <CheckBox
                label={t("MATCH_LEVEL_COMMENTS")}
                checked={checked}
                onPress={(checked) => {
                  checked &&
                    addActionsBeforeBallSave(ACTION_LOGS.MATCH_COMMENT_SAVE);

                  setChecked(checked);
                }}
                disabled={!matchData?.tossWon}
              />
            </View>
            <View flexDirection="row" alignItems="center" gap={10}>
              <Image
                source={require("../../../assets/icons/info-circle.png")}
                h={16}
                w={16}
                alt=""
              />
              <Text variant="mediumText10Gray">
                You can select a comment from the below options also
              </Text>
            </View>
            <View gap={10} pt={15}>
              {commentsList?.map((comment) => (
                <Dropdown
                  title={comment?.title}
                  render={renderComment(comment?.data)}
                />
              ))}
            </View>
          </ScrollView>
          <HStack flex={0.15} gap={12} justifyContent="flex-end">
            <CancelButton
              onPress={() => {
                addActionsBeforeBallSave(ACTION_LOGS.COMMENT_CANCEL);
                navigation.goBack();
              }}
            />
            <SubmitButton onPress={onClickHandleSave} disabled={!comment} />
          </HStack>
        </View>
      }
    />
  );
};
