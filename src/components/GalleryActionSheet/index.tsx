import { useToast } from "@gluestack-ui/themed";
import React, {
  forwardRef,
  useCallback,
  useImperativeHandle,
  useMemo,
  useRef,
} from "react";
import { Alert, Linking, Platform } from "react-native";
import { readFile } from "react-native-fs";
import { check, PERMISSIONS, request, RESULTS } from "react-native-permissions";
import {
  ActionSheetComponent,
  ActionSheetComponentRefProps,
} from "../ActionSheetComponent";
import { ShowToast } from "../ShowToast";
import {
  GalleryActionSheetProps,
  PickerResponse,
} from "./GalleryActionSheet.interfaces";

let DocumentPicker: any = null;
let RNFS: any = null;

export const GalleryActionSheet = forwardRef(
  (
    {
      getImages,
      includeBase64Prefix = false,
      imagesType = "string",
      enableDocUpload,
      getData,
    }: GalleryActionSheetProps,
    ref
  ) => {
    const bottomSheetRef = useRef<ActionSheetComponentRefProps>(null);
    const toast = useToast();

    const getRequiredPermissions = useCallback(async () => {
      if (Platform.OS === "ios") {
        const status = await request(PERMISSIONS.IOS.PHOTO_LIBRARY);
        return status === RESULTS.GRANTED || status === RESULTS.LIMITED;
      }

      // Android permission strategy
      let permissionsToCheck = [];

      // Always request these for image picking
      if (Platform.Version >= 33) {
        // Android 13+
        permissionsToCheck.push(PERMISSIONS.ANDROID.READ_MEDIA_IMAGES);
        if (Platform.Version >= 34) {
          // Android 15+
          permissionsToCheck.push(
            PERMISSIONS.ANDROID.READ_MEDIA_VISUAL_USER_SELECTED
          );
        }
      } else {
        // For Android 12 and below, we'll use MediaStore API which doesn't need WRITE_EXTERNAL_STORAGE
        permissionsToCheck.push(PERMISSIONS.ANDROID.READ_EXTERNAL_STORAGE);
      }

      // For document picker (if enabled)
      if (enableDocUpload) {
        if (Platform.Version >= 30) {
          permissionsToCheck.push(PERMISSIONS.ANDROID.READ_MEDIA_IMAGES);
        } else {
          // Use Storage Access Framework (SAF) instead of direct file access
          // No permission needed for SAF
        }
      }

      try {
        for (const permission of permissionsToCheck) {
          const status = await check(permission);
          if (status !== RESULTS.GRANTED) {
            const newStatus = await request(permission);
            if (newStatus !== RESULTS.GRANTED) {
              throw new Error(`Permission ${permission} denied`);
            }
          }
        }
        return true;
      } catch (error) {
        Alert.alert(
          "Permission Required",
          "Please allow access to files and media in settings",
          [
            { text: "Cancel", style: "cancel" },
            { text: "Open Settings", onPress: () => Linking.openSettings() },
          ]
        );
        return false;
      }
    }, [enableDocUpload]);

    const handleImageResponse = useCallback(
      async (images: any) => {
        const processedImages = Array.isArray(images) ? images : [images];

        if (imagesType === "string") {
          let imagesData: string[] = [];
          let filesData: PickerResponse[] = [];

          await Promise.all(
            processedImages.map(async (item) => {
              filesData.push({
                uri: item.path,
                name:
                  item.filename ||
                  `image_${Date.now()}.${item.mime?.split("/")[1] || "jpg"}`,
                type: item.mime,
                size: item.size,
              });

              const base64String = await readFile(item.path, "base64");

              if (includeBase64Prefix && base64String) {
                imagesData.push(`data:${item.mime};base64,${base64String}`);
              } else if (base64String) {
                imagesData = [...imagesData, base64String];
              }
            })
          );

          getData?.(filesData);
          getImages?.(imagesData);
        } else if (imagesType === "binary") {
          // 👇 New binary mode
          const filesData = processedImages?.map((item) => ({
            uri: item.path,
            type: item.mime,
            fileName:
              item.filename?.toLowerCase() ||
              `image_${Date.now()}.${
                item?.mime?.split("/")?.[1]?.toLowerCase() || "jpg"
              }`,
          }));

          getImages?.(filesData);
        } else {
          getImages?.(processedImages);
        }
      },
      [getImages, getData, includeBase64Prefix, imagesType]
    );

    const launchImageLibraryHandler = useCallback(async () => {
      try {
        if (Platform.OS === "web") {
          const input = document.createElement("input");
          input.type = "file";
          input.accept = "image/*";
          input.onchange = async () => {
            const file = input.files?.[0];
            if (file) {
              const reader = new FileReader();
              reader.onload = () => {
                const result = reader.result as string;
                getImages?.([result]);
                getData?.([
                  {
                    uri: result,
                    name: file.name,
                    type: file.type,
                    size: file.size,
                  },
                ]);
              };
              reader.readAsDataURL(file);
            }
          };
          input.click();
        } else {
          const hasPermission = await getRequiredPermissions();
          if (!hasPermission) return;

          const ImagePicker = await import("react-native-image-crop-picker");

          const images = await ImagePicker.openPicker({
            multiple: false,
            includeBase64: includeBase64Prefix,
            mediaType: "photo",
            compressImageQuality: 0.8,
            forceNewPhotoPicker: Platform.Version >= 34,
            cropperChooseText: "Select",
            cropperCancelText: "Cancel",
            writeTempFile: false, // Reduces storage permission needs
            smartAlbums: ["PhotoStream", "Generic", "UserLibrary"],
          });

          await handleImageResponse(images);
        }
      } catch (err) {
        if (!err?.message?.includes("User cancelled")) {
          ShowToast({
            title: "Failed to access photos",
            toast,
            variant: "Error",
          });
        }
      }
    }, [
      handleImageResponse,
      includeBase64Prefix,
      toast,
      getRequiredPermissions,
    ]);

    const launchCameraHandler = useCallback(async () => {
      if (Platform.OS === "web") {
        Alert.alert("Not Supported", "Camera is not supported on web.");
        return;
      }

      try {
        const cameraPermission = Platform.select({
          ios: PERMISSIONS.IOS.CAMERA,
          android: PERMISSIONS.ANDROID.CAMERA,
        });

        const status = await check(cameraPermission);
        if (status === RESULTS.DENIED) {
          const newStatus = await request(cameraPermission);
          if (newStatus !== RESULTS.GRANTED) {
            Alert.alert(
              "Permission Denied",
              "Camera access is required to take photos."
            );
            return;
          }
        } else if (status === RESULTS.BLOCKED) {
          Alert.alert(
            "Permission Required",
            "Camera access has been blocked. Please enable it in settings.",
            [
              { text: "Cancel", style: "cancel" },
              { text: "Open Settings", onPress: () => Linking.openSettings() },
            ]
          );
          return;
        }

        const ImagePicker = await import("react-native-image-crop-picker");

        const image = await ImagePicker.openCamera({
          includeBase64: includeBase64Prefix,
          mediaType: "photo",
          compressImageQuality: 0.8,
          cropping: false,
          useFrontCamera: false,
          forceJpg: true,
          writeTempFile: false, // Avoids storage permission requirement
        });

        await handleImageResponse(image);
      } catch (err) {
        if (!err.message?.includes("User cancelled")) {
          ShowToast({
            title: "Failed to access camera",
            toast,
            variant: "Error",
          });
        }
      }
    }, [handleImageResponse, includeBase64Prefix, toast]);

    const pickFile = async () => {
      if (Platform.OS === "web") {
        const input = document.createElement("input");
        input.type = "file";
        input.accept = "*";
        input.onchange = async () => {
          const file = input.files?.[0];
          if (file) {
            if ((file.size ?? 0) > 500 * 1024) {
              ShowToast({
                title: "File exceeds size limit",
                toast,
                variant: "Error",
              });
              return;
            }

            const reader = new FileReader();
            reader.onload = () => {
              getData?.([
                {
                  uri: reader.result as string,
                  name: file.name,
                  type: file.type,
                  size: file.size,
                },
              ]);
            };
            reader.readAsDataURL(file);
          }
        };
        input.click();
        return;
      }

      if (!DocumentPicker) {
        DocumentPicker = require("react-native-document-picker").default;
      }
      if (!RNFS) {
        RNFS = require("react-native-fs");
      }
      if (true) {
        try {
          const res = await DocumentPicker.pick({
            type: [
              // types.doc,
              // types.docx,
              DocumentPicker.types.pdf,
              // types.csv,
              // types.xlsx,
              // types.zip,
              // types.xls,
              // types.plainText,
            ], // Allow all file types
            allowMultiSelection: true, // Allow selection
          });

          const isAllFielsUnderSizeLimit = res?.every((item) => {
            const fileSizeInKB = (item?.size ?? 0) / 1024;
            return fileSizeInKB <= 500;
          });

          if (!isAllFielsUnderSizeLimit) {
            ShowToast({
              title: "File exceeds size limit",
              toast,
              variant: "Error",
            });
          } else {
            const getRealPath = async (uri: string, name: string) => {
              try {
                const decodedUri = decodeURIComponent(uri); // Decode spaces and special characters
                const [localCopy] = await DocumentPicker.keepLocalCopy({
                  files: [
                    {
                      uri: uri, // Use decoded URI
                      fileName: name.replace(/\s+/g, "_"), // Replace spaces in filename
                    },
                  ],
                  destination: "documentDirectory",
                });

                return localCopy?.localUri;
              } catch (error) {
                console.error("Error resolving file path:", error);
                return null;
              }
            };

            try {
              const data = await Promise.all(
                res?.map(async (item) => ({
                  ...item,
                  uri: await getRealPath(item?.uri, item?.name ?? ""),
                }))
              );
              getData?.(data as any);
            } catch (err) {
              console.log(err);
            }
          }
        } catch (err: any) {
          console.log(err?.message);
          // ShowToast({
          //   title: err?.message,
          //   toast,
          //   variant: "Error",
          // });
        }
      }
    };

    const actionSheetItems = useMemo(
      () =>
        [
          { title: "Load from library", action: launchImageLibraryHandler },
          { title: "Use Camera", action: launchCameraHandler },
          enableDocUpload &&
            Platform.OS !== "web" && {
              title: "Upload Documents",
              action: pickFile,
            },
        ].filter(Boolean),
      [enableDocUpload, launchImageLibraryHandler, launchCameraHandler]
    );

    useImperativeHandle(
      ref,
      () => ({
        openModal: () => bottomSheetRef.current?.open(),
      }),
      []
    );

    return (
      <ActionSheetComponent
        ref={bottomSheetRef}
        actionSheetItems={actionSheetItems}
      />
    );
  }
);
