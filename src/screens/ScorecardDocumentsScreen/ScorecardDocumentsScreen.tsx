import {
  FlatList,
  ImageBackground,
  Pressable,
  useToast,
  VStack,
} from "@gluestack-ui/themed";
import { t } from "i18next";
import React from "react";
import FileViewer from "react-native-file-viewer";
import RNFS from "react-native-fs";
import LinearGradient from "react-native-linear-gradient";
import { useSelector } from "react-redux";
import { EmptyDataComponent } from "../../components/EmptyDataComponent";
import { ShowToast } from "../../components/ShowToast";
import { getMatchInfoHeaders } from "../../store/selector";
import { getFileExtension, getProfileImageUrl } from "../../utils/common";
import { fileIconObj } from "../MyGamesScreen/LeaguesScreen/Tabs/DocumentsScreen/DocumentsScreen.helpers";

export const ScorecardDocumentsScreen = () => {
  const toast = useToast();

  const matchInfoHeaders = useSelector(getMatchInfoHeaders);

  const getDocName = (filePath: string): string => {
    return filePath.split("/").pop() || "";
  };

  const handleOpenFile = async ({
    fileUrl,
    fileName,
    extension,
  }: {
    fileUrl: string;
    fileName: string;
    extension: string;
  }) => {
    try {
      // Download the file locally
      const localFilePath = `${RNFS.DocumentDirectoryPath}/${fileName}.${extension}`;
      const fileExists = await RNFS.exists(localFilePath);

      if (!fileExists) {
        await RNFS.downloadFile({
          fromUrl: fileUrl,
          toFile: localFilePath,
        }).promise;
      }

      await FileViewer.open(localFilePath, { showAppsSuggestions: true });
    } catch (error) {
      ShowToast({ toast, title: "Failed to open the file.", variant: "Error" });
    }
  };

  const renderDocuments = ({ item, index }: any) => {
    return (
      <Pressable
        borderRadius={10}
        w={"48%"}
        mr={index % 2 === 0 ? 5 : 0}
        ml={index % 2 === 0 ? 0 : 5}
        onPress={() => {
          handleOpenFile({
            fileUrl: getProfileImageUrl(item),
            fileName: getDocName(item),
            extension: getFileExtension(item),
          });
        }}
      >
        <VStack
          style={{
            width: "100%",
            height: 140,
            borderRadius: 10,
            overflow: "hidden",
          }}
        >
          <ImageBackground
            source={
              getFileExtension(item) !== "jpg" &&
              getFileExtension(item) !== "png" &&
              getFileExtension(item) !== "jpeg"
                ? fileIconObj?.[getFileExtension(item)] ??
                  require("../../../assets/icons/photo.png")
                : {
                    uri: getProfileImageUrl(item),
                  }
            }
            style={{
              width: "100%",
              height: 140,
            }}
            alt=""
            borderRadius={10}
            resizeMode="contain"
          >
            <LinearGradient
              colors={["#00000000", "#00000080"]}
              style={{
                height: "100%",
                width: "100%",
              }}
            />
          </ImageBackground>
        </VStack>
      </Pressable>
    );
  };

  return (
    <FlatList
      data={matchInfoHeaders.matchDocLinks ?? []}
      renderItem={renderDocuments}
      numColumns={2}
      contentContainerStyle={{
        paddingHorizontal: 13,
        paddingVertical: 10,
        flexGrow: 1,
      }}
      ItemSeparatorComponent={() => <VStack h={10} />}
      columnWrapperStyle={{
        justifyContent: "space-between",
      }}
      ListEmptyComponent={
        <EmptyDataComponent title={t("NO_DOCUMENTS_FOUND")} />
      }
    />
  );
};
