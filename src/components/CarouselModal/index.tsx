import { Image, View } from "@gluestack-ui/themed";
import { t } from "i18next";
import React, {
  forwardRef,
  useCallback,
  useEffect,
  useImperativeHandle,
  useState,
} from "react";
import { Platform } from "react-native";
import { interpolate } from "react-native-reanimated";
import { TAnimationStyle } from "react-native-reanimated-carousel";
import YoutubePlayer from "react-native-youtube-iframe";
import YouTube from "react-youtube";
import { newDesignColors } from "../../styles/colors";
import { height, width } from "../../utils/common";
import { RESOURCE_URL } from "../../utils/constants";
import { ConditionalRender } from "../ConditionalRender";
import { EmptyDataComponent } from "../EmptyDataComponent";
import LoaderComponent from "../LoaderComponent";
import ModalComponent from "../ModalComponent";
import { ReAnimatedCarousel } from "../ReAnimatedCarousel";
import {
  CarouselModalProps,
  RenderGalleryImagesProps,
} from "./CarouselModal.interfaces";

let FastImage: any;
if (Platform.OS !== "web") {
  FastImage = require("react-native-fast-image").default;
}

const opts = {
  height: "180",
  width: `100%`,
  // playerVars: {
  //   // https://developers.google.com/youtube/player_parameters
  //   autoplay: 1,
  // },
};

export const CarouselModal = forwardRef(
  (
    { data, defaultIndex = 0, showCarouselDots = true }: CarouselModalProps,
    ref
  ) => {
    const [openModal, setOpenModal] = useState(false);
    const [carouselIndex, setCarouselIndex] = useState<number>();
    const [playVideo, setPlayVideo] = useState(false);
    const [youtubeVideosState, setYouTubeVideosState] = useState<{
      [key: number]: boolean;
    }>([]);

    const animationStyle: TAnimationStyle = React.useCallback(
      (value: number) => {
        "worklet";

        const zIndex = interpolate(value, [-1, 0, 1], [10, 20, 30]);
        const scale = interpolate(value, [-1, 0, 1], [1.25, 1, 0.25]);
        const opacity = interpolate(value, [-0.75, 0, 1], [0, 1, 0]);

        return {
          transform: [{ scale }],
          zIndex,
          opacity,
        };
      },
      []
    );

    const renderGalleryImages = ({ item }: RenderGalleryImagesProps) => {
      return (
        <View
          key={item?.id}
          flex={1}
          borderWidth={1}
          borderColor={newDesignColors.borderColor}
          borderRadius={10}
          p={8}
          m={6}
          justifyContent="center"
        >
          <ConditionalRender
            condition={!!item?.imagePath}
            ifTrue={
              Platform.OS === "web" ? (
                <Image
                  source={{ uri: `${RESOURCE_URL}${item?.imagePath}` }}
                  style={{ height: "100%", width: "100%" }}
                  resizeMode={"contain"}
                />
              ) : (
                <FastImage
                  source={{ uri: `${RESOURCE_URL}${item?.imagePath}` }}
                  style={{ height: "100%", width: "100%" }}
                  resizeMode={FastImage.resizeMode.contain}
                />
              )
            }
            ifFalse={
              <ConditionalRender
                condition={!!item?.videoUrl}
                ifTrue={
                  <ConditionalRender
                    condition={playVideo}
                    ifTrue={<LoaderComponent />}
                    ifFalse={
                      Platform.OS === "web" ? (
                        <YouTube videoId={item?.videoUrl} opts={opts} />
                      ) : (
                        <YoutubePlayer
                          height={180}
                          play={false}
                          videoId={item?.videoUrl}
                          onChangeState={(event) => {
                            event === "playing" &&
                              setYouTubeVideosState((prev) => ({
                                ...prev,
                                [item?.id]: true,
                              }));
                          }}
                        />
                      )
                    }
                  />
                }
                ifFalse={
                  <EmptyDataComponent title={t("GALLERY_NO_SINGLE_IMAGE")} />
                }
              />
            }
          />
        </View>
      );
    };

    const carouselCloseHandler = useCallback(() => {
      setOpenModal(false);
    }, []);

    const onScrollStartHandler = useCallback(() => {
      const isAnyVideoPlaying = Object?.values(youtubeVideosState)?.some(
        (item) => item
      );
      if (isAnyVideoPlaying) {
        const keys = Object.keys(youtubeVideosState);
        let obj: any = {};
        keys.forEach((key) => {
          obj[key] = false;
        });
        setYouTubeVideosState(obj);
        setPlayVideo(true);
        setTimeout(() => {
          setPlayVideo(false);
        }, 300);
      }
    }, [youtubeVideosState]);

    useImperativeHandle(
      ref,
      () => {
        return {
          openModal: () => {
            setOpenModal(true);
          },
        };
      },
      []
    );

    useEffect(() => {
      setCarouselIndex(defaultIndex);
    }, [defaultIndex]);

    useEffect(() => {
      if (data) {
        let obj: any = {};
        data.forEach((item) => {
          if (item?.videoUrl) obj[item?.id] = false;
        });
        setYouTubeVideosState(obj);
      }
    }, [data]);

    return (
      <ModalComponent
        showModal={openModal}
        disableCancelButton
        rightButtonTitle={t("CLOSE")}
        onClickOk={carouselCloseHandler}
        onClose={carouselCloseHandler}
        hideCloseIcon
        contentStyle={{ height: "70%" }}
        headerTitle={undefined}
      >
        <View style={{ flex: 1 }} alignItems="center">
          <ReAnimatedCarousel
            width={width - 60}
            height={height - height * 0.42}
            style={{ alignItems: "center", justifyContent: "center" }}
            data={data ?? []}
            renderItem={renderGalleryImages}
            defaultIndex={defaultIndex}
            customAnimation={animationStyle}
            type="animated"
          />
        </View>
      </ModalComponent>
    );
  }
);
