import { unwrapResult } from "@reduxjs/toolkit";
import { Alert, Linking, Platform } from "react-native";
import Geolocation from "react-native-geolocation-service";
import { CameraOptions, launchCamera } from "react-native-image-picker";
import { check, PERMISSIONS, request, RESULTS } from "react-native-permissions";
import SocketApis from "../api/socketApi";
import {
  blockUnblockUserThunk,
  clearAllMessagesThunk,
  createMessageThunk,
  deleteChatForUserThunk,
  deleteMessagesThunk,
  getChatConversationsListThunk,
  getChatMembersThunk,
  getConversationsListValue,
  getMessagesByIdsThunk,
  getMessagesThunk,
  getUrlMetaDataThunk,
  getUserStatusAndActivityDateThunk,
  muteConversationNotificationsThunk,
  reportOffenseThunk,
  updateMessageStatusThunk,
  updateUnreadCountOfUserThunk,
  uploadVideoThunk,
} from "../api/thunks/chatThunk";
import { uploadImageThunk } from "../api/thunks/uploadImageThunk";
import { ShowToast } from "../components/ShowToast";
import {
  ConversationList,
  DeleteTypes,
  MessageFromServer,
  MsgTypes,
} from "../interfaces/ChatInterface";
import { StringOrNumber } from "../interfaces/ScoringInterface";
import {
  decryptText,
  encryptText,
  isValidURL,
} from "../screens/Chat/ChatScreen/ChatScreen.helpers";
import {
  setAddNewMessage,
  setSelectedMsgsForDeletion,
  setSendMessageLoader,
  setShowDeleteOption,
  updateConversationList,
} from "../store/slices/chatSlice";
import store, { dispatch } from "../store/store";
import { getCurrentTimestamp, getFilenameFromUri } from "../utils/common";
import { MAX_VIDEO_SIZE } from "../utils/constants";

let ImagePicker: any;
if (Platform.OS !== "web") {
  ImagePicker = require("react-native-image-crop-picker");
}

export class ChatController {
  constructor() {}

  getReduxData() {
    const totalState = store.getState();

    const messagesList = totalState.chat.chatMessages ?? [];
    const selectedChatItem = totalState.chat.selectedChatItem;
    const selectedConversations = totalState.chat.selectedConversations;
    const selectedMsgsForDeletion = totalState.chat.selectedMsgsForDeletion;
    const conversationList = totalState.chat.conversationList ?? [];
    const loginDetails = totalState.login.loginDetails;
    const appState = totalState.login.appState;

    return {
      appState,
      loginDetails,
      messagesList,
      conversationList,
      selectedChatItem,
      selectedConversations,
      selectedMsgsForDeletion,
    };
  }

  async deleteConversation() {
    const conversationId = this.getReduxData().selectedConversations[0];

    await Promise.all([
      await dispatch(
        deleteChatForUserThunk({ conversationId: conversationId })
      ),
      await dispatch(getChatConversationsListThunk()),
    ]);
  }

  async muteUnMuteConversation({
    muteTime = 0,
    unMute,
  }: {
    muteTime: StringOrNumber;
    unMute?: number;
  }) {
    const conversationId =
      this.getReduxData().selectedConversations[0] ||
      this.getReduxData().selectedChatItem?.conversationId;

    let data = { conversationId: conversationId, muteTime: muteTime };

    if (unMute) {
      data.unMute = unMute;
    }

    await Promise.all([
      await dispatch(
        muteConversationNotificationsThunk({
          data,
        })
      ),
      await dispatch(getChatConversationsListThunk()),
    ]);
  }

  async blockUser({
    userId,
    action,
  }: {
    userId: number;
    action: "BLOCK" | "UNBLOCK";
  }) {
    await dispatch(blockUnblockUserThunk({ userId, action }));
  }

  async reportOffense({ userId }: { userId: number }) {
    const messagesArrToReoprt = this.getReduxData()
      ?.messagesList?.filter(
        (x) => x.sender == this.getReduxData().selectedChatItem?.otherUserId
      )
      .slice(-5)
      ?.map((x) => decryptText(x.text));

    await dispatch(reportOffenseThunk({ userId, data: messagesArrToReoprt }));
  }

  async requestLocationPermission(toast: any) {
    let permission =
      Platform.OS === "android"
        ? PERMISSIONS.ANDROID.ACCESS_FINE_LOCATION
        : PERMISSIONS.IOS.LOCATION_WHEN_IN_USE; // or PERMISSIONS.IOS.LOCATION_ALWAYS

    const status = await check(permission);

    if (status === RESULTS.GRANTED) {
      return true; // Permission already granted
    }

    if (status === RESULTS.DENIED) {
      const newStatus = await request(permission);
      if (newStatus === RESULTS.GRANTED) return true;
    }

    if (status === RESULTS.BLOCKED || status === RESULTS.LIMITED) {
      Alert.alert(
        "Permission Required",
        "Location permission is required for accurate location fetching. Please enable it in settings.",
        [
          { text: "Cancel", style: "cancel" },
          { text: "Open Settings", onPress: () => Linking.openSettings() },
        ]
      );

      return false;
    }

    ShowToast({
      title:
        "Permission Denied. Location permission is required to fetch your location.",
      toast,
      variant: "Error",
    });

    return false;
  }

  async getCurrentLocation(toast: any) {
    const hasPermission = await this.requestLocationPermission(toast);
    if (!hasPermission) return;

    try {
      return new Promise((resolve, reject) => {
        Geolocation.getCurrentPosition(
          (position) => {
            const { latitude, longitude } = position.coords;
            resolve({ latitude, longitude });
          },
          (error) => {
            console.error("Error fetching location:", error.message);
            reject(error);
          },
          { enableHighAccuracy: true, timeout: 15000, maximumAge: 10000 }
        );
      });
    } catch (error: any) {
      ShowToast({
        title: `Error, Unable to fetch location: ${error.message}`,
        toast,
        variant: "Error",
      });
      return null;
    }
  }

  updateSelectedMessages({
    messageId,
    isChecked,
    selectedMsgsForDeletion,
  }: {
    selectedMsgsForDeletion: string[];
    messageId: string;
    isChecked: boolean;
  }) {
    const updatedSelection = isChecked
      ? [...selectedMsgsForDeletion, messageId]
      : selectedMsgsForDeletion?.filter((id) => id !== messageId);

    dispatch(setSelectedMsgsForDeletion(updatedSelection));
  }

  async fetchMessages() {
    const { conversationId, otherUserId } =
      this.getReduxData().selectedChatItem || {};

    const chatMessages = this.getReduxData().messagesList;

    const response = unwrapResult(
      await dispatch(
        getMessagesThunk({
          conversationId: conversationId as string,
          receiverId: otherUserId as number,
          offSet: chatMessages?.length,
        })
      )
    );

    if (response?.responseState) {
      const updatedData = await Promise.all(
        response?.data?.map(async (d) => {
          const updatedD = { ...d };

          if (updatedD.text && updatedD.msgType === "TEXT") {
            updatedD.text = decryptText(updatedD.text);

            if (isValidURL({ str: updatedD.text })) {
              const urlMetaDataResponse = unwrapResult(
                await dispatch(
                  getUrlMetaDataThunk({ data: { urlStr: updatedD.text } })
                )
              );
              updatedD.isURL = true;

              if (
                urlMetaDataResponse.data &&
                Object.keys(urlMetaDataResponse.data).length > 0
              ) {
                updatedD.urlMetadata = urlMetaDataResponse.data;
              }
            }
          } else if (updatedD.text && updatedD.msgType == "OBJECT") {
            if (!updatedD.text.includes("documentsRep")) {
              const text = decryptText(updatedD.text);
              updatedD.text = JSON.parse(text);

              // check if text is a URL
              if (updatedD.text?.text && isValidURL(updatedD.text?.text)) {
                updatedD.isURL = true;

                const urlMetaDataResponse = unwrapResult(
                  await dispatch(
                    getUrlMetaDataThunk({ data: { urlStr: updatedD.text } })
                  )
                );

                updatedD.urlMetadata = urlMetaDataResponse.data;
              }
            }
          } else if (
            updatedD.text &&
            (updatedD.msgType == "IMAGE" ||
              updatedD.msgType == "VIDEO" ||
              updatedD.msgType == "FILE")
          ) {
            // text does not contains documentsRep means it's encrypted
            if (!updatedD.text.includes("documentsRep")) {
              // decrypt text, if it was encrypted
              updatedD.text = decryptText(updatedD.text);

              if (updatedD.msgType == "FILE" && updatedD.text?.length) {
                updatedD.fileType = updatedD.text?.split("/").pop();
              }
            }
          } else if (updatedD.text && updatedD.msgType == "LOCATION") {
            // decrypt text
            let location = decryptText(updatedD.text);
            location = location?.split(",");
            updatedD.text = {
              lat: location[0],
              long: location[1],
            };
          }

          return updatedD;
        })
      );

      dispatch(setAddNewMessage([...updatedData, ...chatMessages]));

      this.fetchReplyMessagesByIds();
    }
  }

  async fetchData({
    selectedChatItem,
    appStatus,
  }: {
    selectedChatItem: ConversationList;
    appStatus: boolean;
  }) {
    const { conversationId, otherUserId, otherUserName } =
      selectedChatItem || {};

    let status = "Delivered";
    if (appStatus) {
      status = "READ";
    }

    if (conversationId || otherUserName === "CricClubs Support") {
      await Promise.all([
        dispatch(getChatMembersThunk({ conversationId })),
        // dispatch(
        //   getMessagesThunk({
        //     conversationId,
        //     receiverId: otherUserId as number,
        //   })
        // ),
        dispatch(updateMessageStatusThunk({ conversationId, status })),
      ]);

      const response = unwrapResult(
        await dispatch(
          getMessagesThunk({
            conversationId,
            receiverId: otherUserId as number,
          })
        )
      );

      if (response?.responseState && Array.isArray(response?.data)) {
        const updatedData = await Promise.all(
          response?.data?.map(async (d) => {
            const updatedD = { ...d };

            if (updatedD.text && updatedD.msgType === "TEXT") {
              updatedD.text = decryptText(updatedD.text);

              if (isValidURL({ str: updatedD.text })) {
                const urlMetaDataResponse = unwrapResult(
                  await dispatch(
                    getUrlMetaDataThunk({ data: { urlStr: updatedD.text } })
                  )
                );
                updatedD.isURL = true;

                if (
                  urlMetaDataResponse.data &&
                  Object.keys(urlMetaDataResponse.data).length > 0
                ) {
                  updatedD.urlMetadata = urlMetaDataResponse.data;
                }
              }
            } else if (updatedD.text && updatedD.msgType == "OBJECT") {
              if (!updatedD.text.includes("documentsRep")) {
                const text = decryptText(updatedD.text);
                updatedD.text = JSON.parse(text);

                // check if text is a URL
                if (updatedD.text?.text && isValidURL(updatedD.text?.text)) {
                  updatedD.isURL = true;

                  const urlMetaDataResponse = unwrapResult(
                    await dispatch(
                      getUrlMetaDataThunk({ data: { urlStr: updatedD.text } })
                    )
                  );

                  updatedD.urlMetadata = urlMetaDataResponse.data;
                }
              }
            } else if (
              updatedD.text &&
              (updatedD.msgType == "IMAGE" ||
                updatedD.msgType == "VIDEO" ||
                updatedD.msgType == "FILE")
            ) {
              // text does not contains documentsRep means it's encrypted
              if (!updatedD.text.includes("documentsRep")) {
                // decrypt text, if it was encrypted
                updatedD.text = decryptText(updatedD.text);

                if (updatedD.msgType == "FILE" && updatedD.text?.length) {
                  updatedD.fileType = updatedD.text?.split("/").pop();
                }
              }
            } else if (updatedD.text && updatedD.msgType == "LOCATION") {
              // decrypt text
              let location = decryptText(updatedD.text);
              location = location?.split(",");
              updatedD.text = {
                lat: location[0],
                long: location[1],
              };
            }

            return updatedD;
          })
        );

        dispatch(setAddNewMessage(updatedData));

        this.fetchReplyMessagesByIds();
      }

      if (otherUserId) {
        await dispatch(
          getUserStatusAndActivityDateThunk({ receiver: otherUserId })
        );
      }
    }
  }

  async fetchReplyMessagesByIds() {
    const chatMessages = this.getReduxData().messagesList;

    let replyMessageIds: string[] = [];

    // Collect reply message IDs to fetch, only if replyMessageObject not already present
    if (chatMessages && chatMessages.length > 0) {
      replyMessageIds = chatMessages
        .map((eachMessage) => {
          if (eachMessage.replyMessageId && !eachMessage.replyMessageObject) {
            return eachMessage.replyMessageId;
          }
        })
        .filter((id): id is string => id !== undefined);
    }

    if (replyMessageIds?.length > 0) {
      const response = unwrapResult(
        await dispatch(getMessagesByIdsThunk({ data: replyMessageIds }))
      );

      if (response?.responseState && response?.data) {
        const updatedChatMessages = [...chatMessages]; // Create a copy of the array

        response.data.forEach((v) => {
          const index = updatedChatMessages?.findIndex(
            (x) => v?.messageId === x?.replyMessageId
          );
          if (index !== -1) {
            // Decrypt text if available
            if (v.text) {
              v.text = decryptText(v.text);
            }
            updatedChatMessages[index] = {
              ...updatedChatMessages[index],
              replyMessageObject: { ...v, text: decryptText(v.text) },
            };
          }
        });

        dispatch(setAddNewMessage(updatedChatMessages));
      }
    }
  }

  async sendMessage({
    text,
    msgType,
    receiver,
    conversationId,
    replyMessageId,
  }: {
    text: string;
    receiver?: number;
    msgType: MsgTypes;
    conversationId: string;
    replyMessageId?: string;
  }) {
    const socketApi = await SocketApis.getInstance();

    const selectedChatItem = this.getReduxData().selectedChatItem;
    const userId = this.getReduxData().loginDetails?.userId;

    const data: {
      text: string;
      msgType: MsgTypes;
      receiver?: number;
      conversationId: string;
      replyMessageId?: string;
    } = {
      text,
      msgType,
      conversationId,
    };

    if (receiver) {
      data.receiver = receiver;
    }

    if (replyMessageId) {
      data.replyMessageId = replyMessageId;
    }

    const response = unwrapResult(
      await dispatch(
        createMessageThunk({
          data,
        })
      )
    );

    if (response?.responseState) {
      if (msgType === "TEXT") {
        dispatch(
          setAddNewMessage([
            ...this.getReduxData().messagesList,
            {
              ...response?.data,
              text: decryptText(response?.data?.text),
              status: "Sent",
              timestamp: getCurrentTimestamp(),
            },
          ])
        );
      } else if (msgType === "LOCATION") {
        let location = decryptText(response?.data?.text);
        location = location?.split(",");
        const text = {
          lat: location[0],
          long: location[1],
        };

        dispatch(
          setAddNewMessage([
            ...this.getReduxData().messagesList,
            {
              ...response?.data,
              text,
              status: "Sent",
              timestamp: getCurrentTimestamp(),
            },
          ])
        );
      } else if (
        msgType === "IMAGE" ||
        msgType === "VIDEO" ||
        msgType === "FILE"
      ) {
        let updatedD = { ...response?.data };

        if (!updatedD.text.includes("documentsRep")) {
          // decrypt text, if it was encrypted
          updatedD.text = decryptText(updatedD.text);

          if (updatedD.msgType == "FILE" && updatedD.text?.length) {
            updatedD.fileType = updatedD.text?.split("/").pop();
          }
        }

        dispatch(
          setAddNewMessage([
            ...this.getReduxData().messagesList,
            { ...updatedD, status: "Sent", timestamp: getCurrentTimestamp() },
          ])
        );
      }

      this.fetchReplyMessagesByIds();

      if (response?.data?.text) {
        socketApi.sendMessage({
          senderId: userId,
          members: selectedChatItem?.members
            ?.filter((item) => item !== userId)
            ?.map((item) => `${item}`),
          message: response.data,
        });
      }
    }
  }

  async deleteMessages({
    deleteType,
    toast,
  }: {
    deleteType: DeleteTypes;
    toast: any;
  }) {
    const msgIds = this.getReduxData().selectedMsgsForDeletion;
    const messagesList = this.getReduxData().messagesList;

    if (msgIds?.length > 0) {
      const response = unwrapResult(
        await dispatch(
          deleteMessagesThunk({
            data: msgIds,
            deleteType,
          })
        )
      );

      dispatch(setSelectedMsgsForDeletion([])); // Empty the list if the deletion is successfull

      dispatch(setShowDeleteOption(false)); // Hide the deletebar

      // Remove the msgs from the local ChtMessages that are deleted

      const updatedSelection = messagesList?.filter(
        (message) => !msgIds?.includes(message?.messageId)
      );

      dispatch(setAddNewMessage(updatedSelection));
    } else {
      ShowToast({
        toast,
        variant: "Warning",
        title: "Please select a Message to delete",
      });
    }
  }

  async clearAllMessages() {
    const conversationId = this.getReduxData().selectedChatItem?.conversationId;

    const response = unwrapResult(
      await dispatch(
        clearAllMessagesThunk({ conversationId: conversationId as string })
      )
    );

    if (response?.responseState) {
      dispatch(setAddNewMessage([]));
    }
  }

  async uploadImageAndSendMessage({
    conversationId,
    base64,
    msgType,
  }: {
    base64: string;
    msgType: MsgTypes;
    conversationId: string;
  }) {
    const res = unwrapResult(
      await dispatch(
        uploadImageThunk({
          data: base64,
        })
      )
    );

    if (res?.responseState) {
      await this.sendMessage({
        msgType: msgType,
        text: encryptText(res?.data),
        conversationId,
      });
    }
  }
  async launchCameraHandler(options: CameraOptions): Promise<any> {
    const permission =
      Platform.OS === "ios"
        ? PERMISSIONS.IOS.CAMERA
        : PERMISSIONS.ANDROID.CAMERA;

    const status = await check(permission);

    if (status === RESULTS.GRANTED) {
      return new Promise((resolve, reject) => {
        launchCamera(options, (response) => {
          if (response.didCancel) {
            reject(new Error("User canceled camera operation"));
          } else if (response.errorCode) {
            reject(new Error(`Camera error: ${response.errorMessage}`));
          } else {
            resolve(response);
          }
        });
      });
    }

    if (status === RESULTS.DENIED) {
      const newStatus = await request(permission);
      if (newStatus === RESULTS.GRANTED) {
        return this.launchCameraHandler(options); // Retry camera launch after permission granted
      }
    }

    if (status === RESULTS.BLOCKED || status === RESULTS.LIMITED) {
      Alert.alert(
        "Permission Required",
        "Camera permission is required. Please enable it in settings.",
        [
          { text: "Cancel", style: "cancel" },
          { text: "Open Settings", onPress: () => Linking.openSettings() },
        ]
      );
      throw new Error("Camera permission permanently denied");
    }

    throw new Error("Camera permission not granted");
  }

  async onPressLaunchCamera({
    conversationId,
    toast,
    msgType,
  }: {
    conversationId: string;
    toast: any;
    msgType: "IMAGE" | "VIDEO";
  }) {
    dispatch(setSendMessageLoader(true));

    try {
      const options: CameraOptions = {
        mediaType: msgType === "IMAGE" ? "photo" : "video",
      };

      if (msgType === "IMAGE") {
        options.includeBase64 = true;
      }

      if (msgType === "VIDEO") {
        options.videoQuality = "high";
      }

      const data = await this.launchCameraHandler(options);

      if (msgType === "IMAGE" && data?.assets?.[0]?.base64) {
        await this.uploadImageAndSendMessage({
          base64: `data:image/png;base64,${data.assets[0].base64}`,
          conversationId,
          msgType: msgType,
        });
      } else if (msgType === "VIDEO") {
        await this.uploadVideoToServer({
          videoAsset: data?.assets?.[0],
          conversationId,
          toast,
        });
      }
    } catch (error: any) {
      // ShowToast({ title: error, variant: "Error", toast });
      return;
    } finally {
      // Stop loader
      dispatch(setSendMessageLoader(false));
    }
  }

  async openMediaPicker() {
    try {
      const media = await ImagePicker.openPicker({
        mediaType: "any", // Can be 'photo', 'video', or 'any'
        includeBase64: true,
      });
      return media; // Return the media data
    } catch (error) {
      console.log("Error picking media:", error);
      // throw error;
    }
  }

  async onPressOpenGallery({
    conversationId,
    toast,
  }: {
    conversationId: string;
    toast: any;
  }) {
    dispatch(setSendMessageLoader(true));

    try {
      const media = await this.openMediaPicker();

      if (
        media?.mime === "image/jpeg" ||
        media?.mime === "image/png" ||
        media?.mime === "image/jpg"
      ) {
        await this.uploadImageAndSendMessage({
          base64: `data:${media?.mime};base64,${media?.data ?? ""}`,
          conversationId,
          msgType: "IMAGE",
        });
      } else {
        await this.uploadVideoToServer({
          videoAsset: {
            ...media,
            fileName: media?.filename ?? getFilenameFromUri(media?.path ?? ""),
            uri: media?.path,
            type: media?.mime,
            fileSize: media?.size,
          },
          conversationId,
          toast,
        });
      }
    } catch (error: any) {
      // ShowToast({ title: error.message, variant: "Error", toast });
      console.log("Error while opening gallery:", error);
      return;
    } finally {
      // Stop loader
      dispatch(setSendMessageLoader(false));
    }
  }

  async uploadVideoToServer({
    toast,
    videoAsset,
    conversationId,
  }: {
    toast: any;
    videoAsset: any;
    conversationId: string;
  }) {
    dispatch(setSendMessageLoader(true));

    try {
      const { uri, fileName, fileSize, type } = videoAsset;

      if (!uri || !fileName || !fileSize) {
        ShowToast({
          title: "Invalid Video, The selected video is not valid.",
          variant: "Warning",
          toast,
        });
        return;
      }

      if (fileSize > MAX_VIDEO_SIZE) {
        ShowToast({
          title: "Max Limit, Maximum video size allowed: 80 MB",
          variant: "Warning",
          toast,
        });
        return;
      }

      // Prepare form data for upload
      const formData = new FormData();
      formData.append("file", {
        uri: Platform.OS === "ios" ? uri.replace("file://", "") : uri,
        name: fileName,
        type,
      });

      // Upload video to server

      const response = await unwrapResult(
        await dispatch(uploadVideoThunk({ data: formData }))
      );

      if (response?.responseState) {
        await this.sendMessage({
          msgType: "VIDEO",
          text: encryptText(response?.data),
          conversationId,
        });
      } else {
        ShowToast({
          title: response?.errorMessage,
          variant: "Error",
          toast,
        });
        console.error("Upload failed:", response?.data);
      }
    } catch (error: any) {
      console.error("Error uploading video:", error);
    } finally {
      dispatch(setSendMessageLoader(false));
    }
  }

  /**Socket functions */

  async getMessagesFromSocket(data: MessageFromServer) {
    const conversations = [...this.getReduxData()?.conversationList];

    // Find the conversation
    const conversationIndex = conversations.findIndex(
      (conversation) => conversation?.conversationId === data?.conversationId
    );

    if (conversationIndex !== -1) {
      // Get the existing conversation object
      const updatedConversation = { ...conversations[conversationIndex] };

      // Update the conversation details
      updatedConversation.lastMsg = data.text;
      updatedConversation.lastMsgType = data.msgType;
      updatedConversation.lastMsgTimeStamp =
        data.timeNow ?? updatedConversation.lastMsgTimeStamp;
      updatedConversation.unReadCount =
        (updatedConversation.unReadCount ?? 0) + 1;
      updatedConversation.lastMsgUserId = data.lastMsgUserId;

      // Remove the conversation from its current position
      conversations.splice(conversationIndex, 1);

      // Insert the updated conversation at the top of the list
      conversations.unshift(updatedConversation);

      // Dispatch the updated conversation list
      dispatch(updateConversationList(conversations));
    } else {
      // If the conversation doesn't exist, fetch the latest conversation list
      await dispatch(getChatConversationsListThunk());
    }
  }

  async getMessagesFromSocketInConversation(data: MessageFromServer) {
    const selectedChatItem = this.getReduxData().selectedChatItem;
    const userId = this.getReduxData().loginDetails?.userId;
    const messages = this.getReduxData().messagesList;

    if (
      !selectedChatItem?.chatBlockedMembers ||
      selectedChatItem?.chatBlockedMembers?.length == 0
    ) {
      if (
        !selectedChatItem?.conversationId ||
        selectedChatItem?.conversationId == data?.conversationId
      ) {
        const d = data;
        // update existing user last message to current user
        // TODO
        // this.updateMessageToUsersList(d);
        if (d.sender != userId) {
          if (d?.timeNow) d.timestamp = d.timeNow;
          if (d.text && d.msgType == "TEXT") {
            // decrypt text
            d.text = decryptText(d.text);
            // check if text is a URL

            if (isValidURL({ str: d.text })) {
              const urlMetaDataResponse = unwrapResult(
                await dispatch(
                  getUrlMetaDataThunk({ data: { urlStr: d.text } })
                )
              );
              d.isURL = true;

              if (
                urlMetaDataResponse.data &&
                Object.keys(urlMetaDataResponse.data).length > 0
              ) {
                d.urlMetadata = urlMetaDataResponse.data;
              }
            }
          }

          // msgType OBJECT usually contains {text, image} later may include video, location etc..
          else if (d.text && d.msgType == "OBJECT") {
            // text does not contains documentsRep means it's encrypted
            if (!d.text.includes("documentsRep")) {
              // decrypt text, if it was encrypted
              const text = decryptText(d.text);
              d.text = JSON.parse(text);
              // check if text is a URL
              if (d.text && isValidURL(d?.text)) {
                // this.getUrlMetadataOBJECT({
                //   text: d.text?.text,
                //   messageId: d.messageId,
                // });
                // d.text["isURL"] = true;

                d.isURL = true;

                const urlMetaDataResponse = unwrapResult(
                  await dispatch(
                    getUrlMetaDataThunk({ data: { urlStr: d.text } })
                  )
                );

                d.urlMetadata = urlMetaDataResponse.data;
              }
            }
          } else if (
            d.text &&
            (d.msgType == "IMAGE" ||
              d.msgType == "VIDEO" ||
              d.msgType == "FILE")
          ) {
            // text does not contains documentsRep means it's encrypted
            if (!d.text.includes("documentsRep")) {
              // decrypt text, if it was encrypted
              d.text = decryptText(d.text);

              if (d.msgType == "FILE" && d.text?.length) {
                d.fileType = d.text?.split("/").pop();
              }
            }
          } else if (d.text && d.msgType == "LOCATION") {
            // decrypt text
            let location = decryptText(d.text);
            location = location?.split(",");
            d.text = {
              lat: location[0],
              long: location[1],
            };
          }

          // push new message now

          dispatch(setAddNewMessage([...messages, d]));

          // check and fetch if any replyMessageId found
          this.fetchReplyMessagesByIds();

          // mark as read
          // call an API to update unread count as 0
          if (selectedChatItem)
            this.updateUnreadCountOfUser({
              conversationId: selectedChatItem?.conversationId,
            });
        }
      }
      if (selectedChatItem?.conversationId) {
        this.updateMessageStatus({
          conversationId: selectedChatItem?.conversationId,
          otherUserId: selectedChatItem?.members
            ?.filter((item) => item !== userId)
            ?.map((item) => `${item}`),
        });
      }
    }
  }

  async updateUnreadCountOfUser({
    conversationId,
  }: {
    conversationId: string;
  }) {
    const response = await unwrapResult(
      await dispatch(updateUnreadCountOfUserThunk({ conversationId }))
    );

    if (response?.responseState && response?.data) {
      const updatedConversations = this.getReduxData().conversationList.map(
        (conversation) =>
          conversation.conversationId === conversationId
            ? { ...conversation, unReadCount: 0 }
            : conversation
      );

      dispatch(updateConversationList(updatedConversations));
    }
  }

  async updateMessageStatus({
    conversationId,
    otherUserId,
  }: {
    conversationId: string;
    otherUserId: string[];
  }) {
    if (conversationId) {
      const appState = this.getReduxData().appState;
      const userId = this.getReduxData().loginDetails?.userId;
      const socketApi = await SocketApis.getInstance();

      let status = "Delivered";
      if (appState) status = "Read";
      // update the status in socket
      socketApi.updateMessageStatusEvent({
        senderId: `${userId}`,
        conversationId,
        members: otherUserId,
        status,
      });
      // update in db by calling API

      const res = await unwrapResult(
        await dispatch(updateMessageStatusThunk({ conversationId, status }))
      );

      if (res?.responseState) {
        console.log("updateMessageStatus", res.data);
      } else {
        console.log("Failed to call API");
      }
    }
  }

  async socketMessageStatusChanged() {
    // not handled for groups, only one to one

    const selectedChatItem = this.getReduxData().selectedChatItem;

    const socketApi = await SocketApis.getInstance();

    if (!selectedChatItem || !selectedChatItem?.groupName) {
      // socket get message status changed value delivered/read etc

      socketApi.messageStatusChangedEvent().subscribe({
        next: (data) => {
          const updatedChatMessages = this.getReduxData().messagesList.reduce(
            (acc, item) => {
              const id = item.converstationId || item.conversationId;
              if (id === data.conversationId && item.status !== "Read") {
                acc.push({ ...item, status: data.status });
              } else {
                acc.push(item);
              }
              return acc;
            },
            []
          );

          // Update the state with the new messages list
          dispatch(setAddNewMessage(updatedChatMessages));
        },
        error: (err) =>
          console.error("Error in messageStatusChangedEvent subscription", err),
      });
    }
  }

  getTotalUnreadCount() {
    let unReadMsgConversationCount: StringOrNumber[] = [];

    const conversationListSubscribed = getConversationsListValue().subscribe(
      (conversationsList) => {
        if (
          conversationsList &&
          conversationsList.length > 0 &&
          localStorage.getItem("userId")
        ) {
          const convMap = conversationsList?.filter(
            (x: any) =>
              x.lastMsgUserId?.toString() !=
                localStorage.getItem("userId")?.toString() &&
              x.unReadCount > 0 &&
              (!x.chatBlockedMembers ||
                (x.chatBlockedMembers && x.chatBlockedMembers != x.otherUserId))
          );
          if (convMap && convMap?.length > 0) {
            convMap.forEach((x: any) => {
              if (unReadMsgConversationCount?.indexOf(x?.otherUserId) === -1) {
                unReadMsgConversationCount?.push(x?.otherUserId);
              }
            });
          } else {
            // reset it to nothing
            unReadMsgConversationCount = [];
          }
        } else {
          // reset it to nothing
          unReadMsgConversationCount = [];
        }
      }
    );

    return unReadMsgConversationCount;
  }
}
