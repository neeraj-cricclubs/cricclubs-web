import {
  Image,
  Pressable,
  Text,
  useToast,
  View,
  VStack,
} from "@gluestack-ui/themed";
import { unwrapResult } from "@reduxjs/toolkit";
import { useField } from "formik";
import { t } from "i18next";
import React, { useCallback, useMemo, useRef, useState } from "react";
import FileViewer from "react-native-file-viewer";
import RNFS from "react-native-fs";
import { useSelector } from "react-redux";
import {
  uploadDocumentsThunk,
  uploadImageThunk,
} from "../../../api/thunks/uploadImageThunk";
import { uploadTeamLogoThunk } from "../../../api/thunks/uploadTeamLogoThunk";
import { ModalRefProps } from "../../../interfaces/commonInterfaces";
import {
  getMatchInfoHeaders,
  getSelectedLeague,
} from "../../../store/selector";
import { dispatch } from "../../../store/store";
import { newDesignColors } from "../../../styles/colors";
import {
  encrypt,
  getFileExtension,
  getProfileImageUrl,
} from "../../../utils/common";
import { ConditionalRender } from "../../ConditionalRender";
import { EditIcon } from "../../DetailsHeader";
import { GalleryActionSheet } from "../../GalleryActionSheet";
import { PickerResponse } from "../../GalleryActionSheet/GalleryActionSheet.interfaces";
import LoaderComponent from "../../LoaderComponent";
import { ShowToast } from "../../ShowToast";
import { ErrorMessage } from "../ErrorMessage";
import { FormConfigProps } from "../FormComponent.interface";
import { fileIconObj, getFileName } from "./UploadField.helpers";

export const UploadField = <T extends {}>(props: FormConfigProps<T>) => {
  const toast = useToast();

  const selectedLeague = useSelector(getSelectedLeague);
  const matchInfoHeaders = useSelector(getMatchInfoHeaders);

  const encryptedLeagueId = encrypt(String(selectedLeague?.clubId ?? ""));

  const {
    identifier,
    uploadType,
    entityType,
    readonly,
    matchId,
    disableDocUpload,
  } = props;
  const galleryActionSheetRef = useRef<ModalRefProps>(null);

  const [loading, setLoading] = useState(false);

  const [field, _, helpers] = useField(identifier as string);

  const { setValue, setTouched } = helpers;

  const name = useMemo(() => field?.name, [field]);

  const images: string[] = useMemo(() => field?.value, [field]);

  const uploadImageAndDocsHandler = async (res: PickerResponse[]) => {
    const files: string[] = [];
    setLoading(true);

    // if (entityType === "matchDoc") {
    //   const formData = new FormData();
    //   res?.map((item) => {
    //     formData.append("files", {
    //       uri: item?.uri,
    //       type: item?.type, // Adjust type based on your requirements
    //       name: item?.name,
    //     });
    //   });
    //   const response = await unwrapResult(
    //     await dispatch(
    //       uploadMatchDocThunk({
    //         leagueId: encryptedLeagueId,
    //         files: formData,
    //         matchId: matchId ? encrypt(String(matchId)) : "",
    //       })
    //     )
    //   );
    //   if (response?.error) {
    //     ShowToast({
    //       title: response?.message?.text,
    //       toast,
    //       variant: "Error",
    //     });
    //   } else {
    //     ShowToast({
    //       title: response?.message?.text,
    //       toast,
    //       variant: "Success",
    //     });
    //   }
    // } else {
    try {
      await Promise.all(
        res?.map(async (item) => {
          const base64 = await RNFS.readFile(item.uri, "base64");
          const base64WithMimeType = `${item.type};base64,${base64}`;
          const mimeType = item.type;
          let res;
          if (mimeType?.startsWith("image/")) {
            res = await unwrapResult(
              await dispatch(uploadImageThunk({ data: base64WithMimeType }))
            );
          } else {
            // Non-image file selected, call document upload API
            res = await unwrapResult(
              await dispatch(uploadDocumentsThunk({ data: base64WithMimeType }))
            );
          }

          if (res?.error) {
            ShowToast({
              title: res?.error,
              toast,
              variant: "Error",
            });
            setLoading(false);
            return;
          }

          files.push(res?.data);
          ShowToast({
            title: "File Uploaded Successfully",
            toast,
            variant: "Success",
          });
        })
      );
    } catch (err) {
      ShowToast({
        title: "Failed to upload",
        toast,
        variant: "Error",
      });
      console.log(err);
    }
    // }

    setTouched(true);
    setValue([...(images ?? []), ...files]);
    setLoading(false);
  };

  const handleOpenFile = async ({
    fileUrl,
    fileName,
  }: {
    fileUrl: string;
    fileName: string;
  }) => {
    try {
      // Download the file locally
      const localFilePath = `${RNFS.DocumentDirectoryPath}/${fileName}`;
      const fileExists = await RNFS.exists(localFilePath);

      // if (!fileExists) {
      await RNFS.downloadFile({
        fromUrl: fileUrl,
        toFile: localFilePath,
      }).promise;
      // }

      await FileViewer.open(localFilePath, { showAppsSuggestions: true });
    } catch (error) {
      ShowToast({ toast, title: "Failed to open the file.", variant: "Error" });
    }
  };

  const galleryActionSheetLaunchHandler = useCallback(() => {
    galleryActionSheetRef.current?.openModal();
  }, []);

  const uploadBinaryFileHandler = async (
    images: { type: string; uri: string; fileName: string }[]
  ) => {
    const image = images[0];

    if (entityType === "team") {
      const formData = new FormData();
      formData.append("file", {
        uri: image?.uri,
        type: image?.type, // Adjust type based on your requirements
        name: image?.fileName,
      });

      setLoading(true);
      const response = await unwrapResult(
        await dispatch(
          uploadTeamLogoThunk({
            leagueId: encrypt(String(selectedLeague?.clubId)),
            data: formData,
          })
        )
      );

      setTouched(true);
      setValue([response?.data?.filePath]);
      setLoading(false);
    }
  };

  return (
    <VStack gap={10}>
      <ConditionalRender
        condition={uploadType === "profile"}
        ifTrue={
          <View justifyContent="center" alignItems="center">
            <View h={106} w={106} borderRadius={106}>
              <ConditionalRender
                condition={loading}
                ifTrue={<LoaderComponent text="Uploading" />}
                ifFalse={
                  <Image
                    source={{ uri: getProfileImageUrl(images?.[0]) }}
                    h={106}
                    w={106}
                    borderRadius={106}
                    alt=""
                  />
                }
              />

              <View position="absolute" right={0} bottom={0}>
                <EditIcon
                  onPress={() =>
                    !loading && !readonly && galleryActionSheetLaunchHandler()
                  }
                />
              </View>
            </View>
            <GalleryActionSheet
              ref={galleryActionSheetRef}
              getImages={uploadBinaryFileHandler}
              includeBase64Prefix={true}
              imagesType="binary"
            />
          </View>
        }
        ifFalse={
          <View>
            <Pressable
              h={115}
              p={15}
              bg={newDesignColors.white}
              borderWidth={1}
              borderColor={newDesignColors.borderColor}
              borderRadius={10}
              justifyContent="center"
              alignItems="center"
              gap={10}
              onPress={() =>
                !loading &&
                !readonly &&
                galleryActionSheetRef.current?.openModal()
              }
            >
              <ConditionalRender
                condition={loading}
                ifTrue={<LoaderComponent text="Uploading" />}
                ifFalse={
                  <>
                    <Image
                      source={require("../../../../assets/icons/upload_icon.png")}
                      h={38}
                      w={38}
                      alt=""
                    />
                    <Text variant="cardText1">
                      {disableDocUpload
                        ? t("UPLOAD_IMAGE")
                        : t("UPLOAD_IMAGE_OR_DOC")}
                    </Text>
                    <Text variant="regularText11DotColor">
                      {disableDocUpload
                        ? t("UPLOAD_IMAGE_SIZE_LIMIT")
                        : t("UPLOAD_IMAGE_OR_DOC_SIZE_LIMIT")}
                    </Text>
                  </>
                }
              />
              <GalleryActionSheet
                ref={galleryActionSheetRef}
                enableDocUpload={!disableDocUpload}
                getData={uploadImageAndDocsHandler}
              />
            </Pressable>
          </View>
        }
      />

      <ErrorMessage<T> {...{ identifier: name as keyof T }} />
      {images?.map((image, index) => (
        <Pressable
          onPress={() =>
            handleOpenFile({
              fileUrl: getProfileImageUrl(image),
              fileName: getFileName(image) ?? "",
            })
          }
          flexDirection="row"
          alignItems="center"
          gap={10}
          p={8}
          bg={newDesignColors?.backgroundColor}
          borderRadius={10}
        >
          <Image
            source={
              fileIconObj?.[getFileExtension(image)] ?? {
                uri: getProfileImageUrl(image),
              }
            }
            w={53}
            h={35}
            alt=""
            resizeMode="center"
          />
          <Text flex={1} numberOfLines={1} variant="regularText11DotColor">
            {getFileName(image)}
          </Text>
          {!readonly && (
            <Pressable
              onPress={() => {
                setValue(images.filter((_, i) => i !== index));
                setTouched(true);
              }}
            >
              <Image
                source={require("../../../../assets/icons/closeIcon.png")}
                h={20}
                w={20}
                alt=""
              />
            </Pressable>
          )}
        </Pressable>
      ))}
    </VStack>
  );
};
