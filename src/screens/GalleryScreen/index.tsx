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
import { unwrapResult } from "@reduxjs/toolkit";
import { t } from "i18next";
import React, {
  forwardRef,
  useCallback,
  useEffect,
  useImperativeHandle,
  useRef,
  useState,
} from "react";
import { Dimensions } from "react-native";
import { useSelector } from "react-redux";
import {
  deleteGalleryImageThunk,
  getGalleryImagesThunk,
  saveGalleryImageThunk,
} from "../../api/thunks/scoreCardsThunk";
import { CarouselModal } from "../../components/CarouselModal";
import { ConditionalRender } from "../../components/ConditionalRender";
import { EmptyDataComponent } from "../../components/EmptyDataComponent";
import { FloatingInput } from "../../components/FloatingInput";
import { GalleryActionSheet } from "../../components/GalleryActionSheet";
import LoaderComponent from "../../components/LoaderComponent";
import ModalComponent from "../../components/ModalComponent";
import { ShowToast } from "../../components/ShowToast";
import { SubmitButton } from "../../components/SubmitButton";
import { ModalRefProps } from "../../interfaces/commonInterfaces";
import {
  getGalleryImages,
  getGalleryImagesLoading,
  getMatchInfoHeaders,
  getSelectedMatch,
  getSkipLogin,
} from "../../store/selector";
import { dispatch } from "../../store/store";
import { newDesignColors } from "../../styles/colors";
import { getFileExtension } from "../../utils/common";
import { RESOURCE_URL } from "../../utils/constants";
import {
  CarouselDataProps,
  ImageDeleteConfirmationProps,
  ImageDetailsProps,
  RenderGalleryImagesProps,
} from "./GalleryScreen.interfaces";

export const GalleryScreen = forwardRef(
  (
    {
      getSelectedImagesLength,
    }: { getSelectedImagesLength?: (length: number) => void },
    ref
  ) => {
    const toast = useToast();
    const { width, height } = Dimensions.get("window");
    const selectedMatch = useSelector(getSelectedMatch);
    const galleryImages = useSelector(getGalleryImages);
    const galleryImagesLoading = useSelector(getGalleryImagesLoading);
    const matchInfoHeaders = useSelector(getMatchInfoHeaders);
    const skipLogin = useSelector(getSkipLogin);

    const [openBottomSheet, setOpenBottomSheet] = useState(false);
    const [openImageDetailsForm, setOpenImageDetailsForm] = useState(false);
    const [imageDetails, setImageDetails] = useState<ImageDetailsProps>({
      title: "",
      description: "",
    });
    const [base64ImagesData, setBase64ImagesData] = useState<string[]>();
    const [selectedImages, setSelectedImages] = useState<number[]>();
    const [multiSelectModOn, setMultiSelectModeOn] = useState(false);
    const [imageDeleteConfirmation, setImageDeleteConfirmation] =
      useState<ImageDeleteConfirmationProps>({
        open: false,
        data: [],
      });
    const [carouselData, setCarouselData] = useState<CarouselDataProps>({
      data: [],
      defaultIndex: 0,
    });
    const galleryActionSheetRef = useRef<ModalRefProps>(null);
    const carouselModalRef = useRef<ModalRefProps>(null);
    const [loading, setLoading] = useState(false);

    const isFirstFetch = useRef(true);

    const isFocused = useIsFocused();

    const renderGalleryImages = useCallback(
      ({ item, index, hideDetails = false }: RenderGalleryImagesProps) => {
        return (
          <Pressable
            key={item?.id}
            flex={1}
            borderWidth={1}
            borderColor={
              selectedImages?.includes(item?.id)
                ? newDesignColors?.primaryColor
                : newDesignColors.borderColor
            }
            borderRadius={10}
            p={8}
            m={6}
            onLongPress={() => {
              if (!hideDetails) {
                setSelectedImages([item?.id]);
                setMultiSelectModeOn(true);
              }
            }}
            onPress={() => {
              if (!hideDetails) {
                if (multiSelectModOn) {
                  if (selectedImages?.includes(item?.id))
                    setSelectedImages((prev) =>
                      prev?.filter((image) => item?.id !== image)
                    );
                  else setSelectedImages((prev) => [...(prev ?? []), item?.id]);
                } else {
                  setCarouselData((prev) => ({ ...prev, defaultIndex: index }));
                  carouselModalRef.current?.openModal();
                }
              }
            }}
          >
            <Image
              source={{ uri: `${RESOURCE_URL}${item?.path}` }}
              resizeMode="cover"
              w={"$full"}
              h={hideDetails ? "$full" : 100}
              alt=""
            />
            {!hideDetails && (
              <HStack
                alignItems="center"
                justifyContent="space-between"
                pt={10}
              >
                <VStack>
                  {item?.title !== "" && (
                    <Text variant="regularText11DotColor">{`${
                      item?.title
                    }.${getFileExtension(item?.path)}`}</Text>
                  )}
                  {item?.description !== "" && (
                    <Text variant="regularText11DotColor">
                      {item?.description}
                    </Text>
                  )}
                </VStack>
                {matchInfoHeaders?.canDeleteScoreCard === 1 && (
                  <Pressable
                    onPress={() =>
                      setImageDeleteConfirmation((prev) => ({
                        ...prev,
                        open: true,
                        data: [item?.id],
                      }))
                    }
                  >
                    <Image
                      source={require("../../../assets/icons/delete.png")}
                      h={17}
                      w={17}
                      alt=""
                    />
                  </Pressable>
                )}
              </HStack>
            )}
          </Pressable>
        );
      },
      [multiSelectModOn, selectedImages]
    );

    const carouselDataHandler = () => {
      const data = galleryImages?.map((imageData, index) => ({
        id: index,
        imagePath: imageData?.path,
      }));
      setCarouselData({ data, defaultIndex: 0 });
    };

    const getGalleryImagesHandler = useCallback(async () => {
      if (selectedMatch) {
        if (isFirstFetch.current && !galleryImages) {
          setLoading(true);
        }

        await dispatch(
          getGalleryImagesThunk({
            clubId: selectedMatch.clubId,
            matchId: selectedMatch.matchId,
          })
        );

        isFirstFetch.current = false;
        setLoading(false);
      }
    }, [selectedMatch]);

    const imageDetailsModalCloseHandler = useCallback(() => {
      setOpenImageDetailsForm(false);
      setImageDetails({ title: "", description: "" });
    }, []);

    const imageDeleteConfirmationCloseHandler = useCallback(() => {
      setImageDeleteConfirmation((prev) => ({
        ...prev,
        open: false,
        data: [],
      }));
    }, []);

    const setInitialValuesHandler = useCallback(() => {
      setOpenBottomSheet(false);
      setOpenImageDetailsForm(false);
      setImageDetails({ title: "", description: "" });
      setBase64ImagesData([]);
      setSelectedImages([]);
      setMultiSelectModeOn(false);
      imageDeleteConfirmationCloseHandler();
    }, []);

    const uploadImageHandler = useCallback(async () => {
      if (selectedMatch) {
        setLoading(true);
        const response = unwrapResult(
          await dispatch(
            saveGalleryImageThunk({
              clubId: selectedMatch.clubId,
              matchId: selectedMatch.matchId,
              payload: {
                title: imageDetails.title,
                description: imageDetails.description,
                data: base64ImagesData?.[0] ?? "",
              },
            })
          )
        );
        if (response?.responseState) {
          getGalleryImagesHandler();
          ShowToast({
            title: "Image Uploaded Successfully",
            toast,
            variant: "Success",
          });
          setInitialValuesHandler();
        } else {
          ShowToast({
            title:
              response?.responseState?.errorMessage ?? "Image upload error",
            toast,
            variant: "Error",
          });
        }

        setOpenImageDetailsForm(false);
        setLoading(false);
      }
    }, [selectedMatch, imageDetails, base64ImagesData]);

    const deleteMultipleImagesHandler = useCallback(
      async (images: number[]) => {
        if (images) {
          try {
            setLoading(true);
            await Promise.all(
              images?.map(async (id) => {
                const response = unwrapResult(
                  await dispatch(
                    deleteGalleryImageThunk({
                      imageId: id,
                    })
                  )
                );
                if (response?.responseState) {
                  setInitialValuesHandler();
                  getGalleryImagesHandler();
                  ShowToast({
                    title: `${
                      images?.length > 1 ? "images" : "image"
                    } deleted Successfully`,
                    toast,
                    variant: "Success",
                  });
                } else {
                  ShowToast({
                    title:
                      response?.responseState?.errorMessage ??
                      `${images?.length > 1 ? "images" : "image"} delete error`,
                    toast,
                    variant: "Error",
                  });
                }
              })
            );
          } catch (error) {
            console.log(error);
          }
          setLoading(false);
        }
      },
      []
    );

    useEffect(() => {
      let intervalId: NodeJS.Timeout | undefined;

      const fetchData = async () => {
        await getGalleryImagesHandler();
        if (isFirstFetch.current) {
          isFirstFetch.current = false;
        }
      };

      if (isFocused) {
        fetchData();
        intervalId = setInterval(fetchData, 30000);
      }

      return () => {
        if (intervalId) {
          clearInterval(intervalId);
        }
      };
    }, [isFocused, selectedMatch]);

    useEffect(() => {
      if (selectedImages?.length === 0) {
        setMultiSelectModeOn(false);
      }
      getSelectedImagesLength?.(selectedImages?.length ?? 0);
    }, [selectedImages]);

    useEffect(() => {
      galleryImages && carouselDataHandler();
    }, [galleryImages]);

    useImperativeHandle(
      ref,
      () => {
        return {
          open: () => {
            galleryActionSheetRef.current?.openModal();
          },
          onCancelDelete: () => {
            setSelectedImages([]);
          },
          onConfirmDelete: () => {
            selectedImages &&
              setImageDeleteConfirmation((prev) => ({
                ...prev,
                open: true,
                data: selectedImages,
              }));
          },
        };
      },
      [selectedImages]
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
          <VStack bg={newDesignColors.backgroundColor} flex={1} pb={100}>
            <ConditionalRender
              condition={(galleryImages?.length ?? 0) > 0}
              ifTrue={
                <FlatList
                  data={galleryImages}
                  renderItem={renderGalleryImages}
                  numColumns={2}
                  contentContainerStyle={{
                    backgroundColor: newDesignColors.white,
                    padding: 6,
                  }}
                />
              }
              ifFalse={
                <View>
                  <EmptyDataComponent
                    title={
                      (selectedImages?.length ?? 0) <= 0 &&
                      matchInfoHeaders?.canDeleteScoreCard === 1
                        ? t("SCORECARD_GALLERY_EMPTY_CAN_ADD")
                        : t("SCORECARD_GALLERY_EMPTY")
                    }
                    hideImage
                  />
                  {!skipLogin && matchInfoHeaders?.canDeleteScoreCard === 1 && (
                    <SubmitButton
                      onPress={() => galleryActionSheetRef.current?.openModal()}
                      prefix={
                        <Image
                          source={require("../../../assets/icons/addCircleWhite.png")}
                          h={15}
                          w={15}
                          alt=""
                        />
                      }
                      title={t("ADD_IMAGE")}
                      pressableStyle={{}}
                    />
                  )}
                </View>
              }
            />

            <GalleryActionSheet
              ref={galleryActionSheetRef}
              getImages={(images) => {
                setBase64ImagesData(images);
                images?.length > 0 && setOpenImageDetailsForm(true);
              }}
            />

            {openImageDetailsForm && (
              <ModalComponent
                showModal={openImageDetailsForm}
                headerTitle={t("DETAILS")}
                onClickCancel={imageDetailsModalCloseHandler}
                onClose={imageDetailsModalCloseHandler}
                onClickOk={uploadImageHandler}
              >
                <View gap={10}>
                  <FloatingInput
                    showEditIcon={false}
                    label={t("TITLE")}
                    isDefalutFocused={true}
                    value={imageDetails.title}
                    onChange={(text) =>
                      setImageDetails((prev) => ({ ...prev, title: text }))
                    }
                  />
                  <FloatingInput
                    showEditIcon={false}
                    label={t("DESCRIPTION")}
                    value={imageDetails.description}
                    onChange={(text) =>
                      setImageDetails((prev) => ({
                        ...prev,
                        description: text,
                      }))
                    }
                  />
                </View>
              </ModalComponent>
            )}

            {imageDeleteConfirmation?.open && (
              <ModalComponent
                showModal={imageDeleteConfirmation?.open}
                headerTitle={"Delete"}
                onClickCancel={imageDeleteConfirmationCloseHandler}
                onClose={imageDeleteConfirmationCloseHandler}
                onClickOk={() =>
                  deleteMultipleImagesHandler(imageDeleteConfirmation?.data)
                }
                rightButtonTitle="Delete"
                submitButtonProps={{
                  pressableStyle: {
                    backgroundColor: newDesignColors.red,
                    borderColor: newDesignColors?.red,
                    flex: 1,
                  },
                }}
                contentStyle={{ width: "70%" }}
              >
                <Text variant="textSmallGray">
                  {`Are you sure you want to delete this ${
                    imageDeleteConfirmation?.data?.length > 1
                      ? "images"
                      : "image"
                  }?`}
                </Text>
              </ModalComponent>
            )}
            <CarouselModal
              ref={carouselModalRef}
              data={carouselData?.data}
              defaultIndex={carouselData?.defaultIndex}
            />
          </VStack>
        }
      />
      //   }
      //   ifFalse={<LoaderComponent />}
      // />
    );
  }
);
