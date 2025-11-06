import {
  Actionsheet,
  ActionsheetBackdrop,
  ActionsheetContent,
  ActionsheetDragIndicator,
  ActionsheetDragIndicatorWrapper,
  HStack,
  Image,
  Input,
  InputField,
  Pressable,
  ScrollView,
  Spinner,
  Text,
  useToast,
  VStack,
} from "@gluestack-ui/themed";
import { t } from "i18next";
import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  Dimensions,
  KeyboardAvoidingView,
  Platform,
  TextInput,
} from "react-native";
import { useSelector } from "react-redux";
import { HomeController } from "../../controllers/HomeController";
import { useIsKeyboardVisible } from "../../hooks/useIsKeyboardVisible";
import {
  PostComment,
  ReplyComment,
} from "../../screens/HomeScreen/HomeScreen.interface";
import { ReducerState } from "../../store/store";
import { newDesignColors } from "../../styles/colors";
import { userProfileNavigationHandler } from "../../utils/common";
import { RESOURCE_URL } from "../../utils/constants";
import LoaderComponent from "../LoaderComponent";
import { Comment } from "./Comment";

interface PostCommentsCommentsProps {
  showActionsheet: boolean;
  handleClose: () => void;
  navigation: any;
}

const windowWidth = Dimensions.get("window").width;

export const PostComments = ({
  navigation,
  handleClose,
  showActionsheet,
}: PostCommentsCommentsProps) => {
  const homeController = new HomeController();
  const toast = useToast();

  const isKeyboardVisible = useIsKeyboardVisible();

  const comments = useSelector((state: ReducerState) => state.home.comments);
  const loginDetails = useSelector(
    (state: ReducerState) => state.login.loginDetails
  );
  const selectedPostId = useSelector(
    (state: ReducerState) => state.home.selectedPostId
  );
  const isPostCommentLoading = useSelector(
    (state: ReducerState) => state.home.isPostCommentLoading
  );

  const [message, setMessage] = useState("");
  const [selectedReplyComment, setSelectedReplyComment] = useState<
    PostComment | ReplyComment | null
  >(null);
  const [messageSentLoader, setIsMessageSentLoader] = useState(false);
  const [isEditMessage, setIsEditMessage] = useState(false);
  const inputRef = useRef<TextInput>(null);

  const handleChangeText = (text: string) => {
    if (Platform.OS === "web") {
      setMessage(text);
    } else {
      inputRef.current?.setNativeProps({ text });
      setMessage(text);
    }
  };

  useEffect(() => {
    (async () => {
      await homeController.onPressComment({
        postId: selectedPostId ?? "",
        showLoading: true,
      });
    })();
  }, []);

  const height = useMemo(
    () => (isKeyboardVisible ? 300 : 500),
    [isKeyboardVisible]
  );

  return (
    <Actionsheet isOpen={showActionsheet} onClose={handleClose}>
      <ActionsheetBackdrop />
      <ActionsheetContent h={Platform.OS !== "web" ? "$72" : height}>
        <ActionsheetDragIndicatorWrapper>
          <ActionsheetDragIndicator />
        </ActionsheetDragIndicatorWrapper>

        <KeyboardAvoidingView
          behavior={
            Platform.OS === "ios" || Platform.OS === "web"
              ? "padding"
              : undefined
          }
          style={{ flex: 1 }}
          keyboardVerticalOffset={Platform.OS === "web" ? 100 : 0}
        >
          <VStack flex={1}>
            <Text textAlign="center" variant="boldText14Black">
              {t("COMMENTS")}
            </Text>

            {isPostCommentLoading ? (
              <VStack flex={1} justifyContent="center">
                <LoaderComponent />
              </VStack>
            ) : (
              <VStack>
                <ScrollView
                  showsVerticalScrollIndicator={false}
                  contentContainerStyle={{
                    flexGrow: 1,
                    paddingBottom: 100,
                  }}
                  keyboardShouldPersistTaps="handled"
                >
                  {comments?.[selectedPostId]?.map((item: PostComment) => (
                    <Comment
                      key={item.commentId}
                      comment={item}
                      selectedReplyComment={(comment) => {
                        setSelectedReplyComment(comment);
                      }}
                      setMessage={(text) => handleChangeText(text)}
                      setIsEditMessage={setIsEditMessage}
                      onClickProfile={async () => {
                        handleClose();
                        await userProfileNavigationHandler({
                          id: item?.commentUserId,
                          navigation,
                        });
                      }}
                    />
                  ))}
                </ScrollView>

                {selectedReplyComment && (
                  <HStack
                    py={4}
                    px={8}
                    gap={10}
                    alignItems="center"
                    justifyContent="space-between"
                    bg={newDesignColors.selectedCard}
                  >
                    <HStack gap={10} alignItems="center">
                      <Image
                        w={32}
                        h={32}
                        alt=""
                        borderRadius={16}
                        source={
                          selectedReplyComment?.commentUserProfilePicPath
                            ? {
                                uri: `${RESOURCE_URL}${selectedReplyComment?.commentUserProfilePicPath}`,
                              }
                            : require("../../../assets/default/user-cc.png")
                        }
                      />
                      <Text
                        w={windowWidth - 83}
                        variant="mediumText10DotColor"
                        numberOfLines={1}
                      >
                        {selectedReplyComment?.content}
                      </Text>
                    </HStack>
                    <Pressable onPress={() => setSelectedReplyComment(null)}>
                      <Image
                        w={15}
                        h={15}
                        alt=""
                        tintColor={newDesignColors.black}
                        source={require("../../../assets/icons/close.png")}
                      />
                    </Pressable>
                  </HStack>
                )}

                <HStack
                  py={7}
                  gap={7}
                  alignItems="center"
                  px={10}
                  bg="white"
                  w={"100%"}
                >
                  <Image
                    w={32}
                    h={32}
                    alt=""
                    borderRadius={16}
                    source={
                      loginDetails?.profileImage
                        ? {
                            uri: `${RESOURCE_URL}${loginDetails?.profileImage}`,
                          }
                        : require("../../../assets/default/user-cc.png")
                    }
                  />

                  <Input
                    h={40}
                    borderWidth={0}
                    w={"80%"}
                    variant="mediumText12Black"
                  >
                    <InputField
                      ref={inputRef}
                      value={Platform.OS === "web" ? message : undefined}
                      placeholder={t("MESSAGE")}
                      onChangeText={handleChangeText}
                      focus={{
                        borderColor: "transparent",
                        outline: "none",
                        boxShadow: "none",
                      }}
                    />
                  </Input>

                  {messageSentLoader ? (
                    <Spinner />
                  ) : (
                    <Pressable
                      disabled={message?.length === 0}
                      onPress={async () => {
                        setIsMessageSentLoader(true);
                        if (isEditMessage) {
                          await homeController.onClickEdit({
                            message,
                            setMessage: handleChangeText,
                            setIsEditMessage,
                            setSelectedReplyComment,
                          });
                        } else {
                          await homeController.onClickSendComment({
                            message,
                            selectedReplyComment,
                            setMessage: handleChangeText,
                          });
                        }
                        setIsMessageSentLoader(false);
                      }}
                    >
                      <Image
                        w={32}
                        h={32}
                        alt=""
                        source={require("../../../assets/icons/send.png")}
                      />
                    </Pressable>
                  )}
                </HStack>
              </VStack>
            )}
          </VStack>
        </KeyboardAvoidingView>
      </ActionsheetContent>
    </Actionsheet>
  );
};
