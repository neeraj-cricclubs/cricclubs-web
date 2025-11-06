import {
  FlatList,
  HStack,
  Image,
  Pressable,
  Text,
  useToast,
  View,
  VStack,
} from "@gluestack-ui/themed";
import { useIsFocused } from "@react-navigation/native";
import moment from "moment";
import React, {
  forwardRef,
  useCallback,
  useEffect,
  useImperativeHandle,
  useRef,
  useState,
} from "react";
import FileViewer from "react-native-file-viewer";
import RNFS from "react-native-fs";
import { useSelector } from "react-redux";
import { getDocumentsThunk } from "../../../../../api/thunks/leaguesThunk";
import { ConditionalRender } from "../../../../../components/ConditionalRender";
import { EmptyDataComponent } from "../../../../../components/EmptyDataComponent";
import LoaderComponent from "../../../../../components/LoaderComponent";
import { ShowToast } from "../../../../../components/ShowToast";
import { getDocuments, getSelectedLeague } from "../../../../../store/selector";
import { dispatch } from "../../../../../store/store";
import { newDesignColors } from "../../../../../styles/colors";
import {
  convertFileSize,
  getFileExtension,
  getProfileImageUrl,
} from "../../../../../utils/common";
import { fileIconObj } from "./DocumentsScreen.helpers";
import { RenderDocumentsProps } from "./DocumentsScreen.interface";

export const DocumentsScreen = forwardRef(
  ({ emptyDataString }: { emptyDataString?: string }, ref) => {
    const toast = useToast();
    const isFocused = useIsFocused();
    const initialRender = useRef(true);

    const selectedLeague = useSelector(getSelectedLeague);
    const documentsData = useSelector(getDocuments);
    const [loading, setLoading] = useState(!documentsData);

    const getDataHandler = async () => {
      if (selectedLeague) {
        initialRender.current && !documentsData && setLoading(true);
        await dispatch(getDocumentsThunk({ clubId: selectedLeague?.clubId }));
        initialRender.current = false;
        setLoading(false);
      }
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
        ShowToast({
          toast,
          title: "Failed to open the file.",
          variant: "Error",
        });
      }
    };

    const renderDocuments = useCallback(
      ({ item, index }: RenderDocumentsProps) => {
        return (
          <Pressable
            flex={1}
            borderWidth={1}
            borderRadius={10}
            borderColor={newDesignColors.borderColor}
            mb={10}
            p={8}
            bg={newDesignColors.white}
            alignItems="center"
            gap={11}
            flexDirection="row"
            onPress={() =>
              handleOpenFile({
                fileUrl: getProfileImageUrl(item?.url),
                fileName: item?.name,
                extension: getFileExtension(item?.url),
              })
            }
          >
            <Image
              source={
                fileIconObj?.[getFileExtension(item?.url)] ??
                require("../../../../../../assets/icons/photo.png")
              }
              h={34}
              w={34}
              alt=""
            />
            <VStack gap={7} flex={1}>
              <Text variant="semiBoldText12Black">{item?.name}</Text>
              <Text variant="mediumText11DotColor">{item?.description}</Text>
              <HStack
                alignItems="center"
                justifyContent="space-between"
                flex={1}
              >
                <HStack alignItems="center">
                  <Text variant="mediumText11DotColor">{`Date: `}</Text>
                  <Text variant="semiBoldText12Black">
                    {moment(item?.date, "YYYY/MM/DD").format("MMM DD, YYYY")}
                  </Text>
                </HStack>
                <Text variant="mediumText9DotColor">
                  {convertFileSize(item?.size)}
                </Text>
              </HStack>
            </VStack>
          </Pressable>
        );
      },
      []
    );

    useEffect(() => {
      if (isFocused) {
        getDataHandler();
      }
    }, []);

    useImperativeHandle(
      ref,
      () => {
        return {
          onRefresh: getDataHandler,
        };
      },
      []
    );

    return (
      // <ConditionalRender
      //   condition={isFocused}
      //   ifTrue={
      <ConditionalRender
        condition={loading}
        ifTrue={
          <View h={200}>
            <LoaderComponent />
          </View>
        }
        ifFalse={
          <View px={13}>
            <FlatList
              data={documentsData ?? []}
              renderItem={renderDocuments}
              // contentContainerStyle={{
              //   paddingHorizontal: 13,
              //   paddingVertical: 10,
              //   flexGrow: 1,
              // }}
              ListEmptyComponent={
                <EmptyDataComponent title={emptyDataString ?? ""} hideImage />
              }
            />
          </View>
        }
      />
      //   }
      //   ifFalse={<LoaderComponent />}
      // />
    );
  }
);
