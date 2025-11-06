import {
  Box,
  Divider,
  HStack,
  Image,
  ImageBackground,
  Pressable,
  Text,
  VStack,
} from "@gluestack-ui/themed";
import { NavigationProp, useNavigation } from "@react-navigation/native";
import React, { useCallback, useMemo, useRef, useState } from "react";
import { Platform } from "react-native";
import LinearGradient from "react-native-linear-gradient";
import Carousel from "react-native-reanimated-carousel";
import { CarouselModal } from "../../../../components/CarouselModal";
import { ConditionalRender } from "../../../../components/ConditionalRender";
import { ModalRefProps } from "../../../../interfaces/commonInterfaces";
import { AppStackParamList } from "../../../../routes/AppStack";
import { colors, newDesignColors } from "../../../../styles/colors";
import { getProfileImageUrl, width } from "../../../../utils/common";
import { PostImagesProps } from "./PostImages.interface";

let FastImage: any;
if (Platform.OS !== "web") {
  FastImage = require("react-native-fast-image").default;
}

const CompositeImageGrid = ({
  images,
  onPress,
}: {
  images: string[];
  onPress: (index: number) => void;
}) => (
  <VStack>
    <HStack>
      {[0, 1].map((i) => (
        <Pressable key={i} flex={1} onPress={() => onPress(i)}>
          {Platform.OS !== "web" ? (
            <FastImage
              source={{ uri: getProfileImageUrl(images[i]) }}
              style={{
                height: "auto",
                flex: 1,
                aspectRatio: 1,
              }}
              resizeMode={FastImage.resizeMode.cover}
            />
          ) : (
            <Image
              source={{ uri: getProfileImageUrl(images[i]) }}
              style={{ width: "100%", height: 200 }}
              resizeMode="cover"
            />
          )}
        </Pressable>
      ))}
      <Divider
        orientation="vertical"
        position="absolute"
        left="50%"
        h="100%"
        w={6}
        bg={colors.white}
      />
    </HStack>
    <Divider orientation="horizontal" h={6} w="100%" bg={colors.white} />
    {/* bottom image & +1 overlay */}
    <Pressable onPress={() => onPress(2)}>
      <ConditionalRender
        condition={images.length > 3}
        ifTrue={
          <ImageBackground
            source={{ uri: getProfileImageUrl(images[2]) }}
            style={{ width: "100%", height: 200 }}
            resizeMode="cover"
          >
            <LinearGradient
              colors={["rgba(0,0,0,0)", "rgba(0,0,0,1)"]}
              style={{ height: "100%", width: "100%" }}
            />
            <VStack position="absolute" top={60} left={width / 2.15}>
              <Text variant="semiBoldText15White" fontSize={30}>
                {`+${images.length - 3}`}
              </Text>
            </VStack>
          </ImageBackground>
        }
        ifFalse={
          Platform.OS !== "web" ? (
            <FastImage
              source={{ uri: getProfileImageUrl(images[2]) }}
              style={{ width: "100%", height: 200 }}
              resizeMode={FastImage.resizeMode.cover}
            />
          ) : (
            <Image
              source={{ uri: getProfileImageUrl(images[2]) }}
              style={{ width: "100%", height: 200 }}
              resizeMode="cover"
            />
          )
        }
      />
    </Pressable>
  </VStack>
);

// main component
export const PostImages = ({
  postData,
  onPressComment,
  onSuccess,
}: PostImagesProps) => {
  const navigation =
    useNavigation<NavigationProp<AppStackParamList, "PostPollDetailsScreen">>();

  const images = useMemo(() => {
    const raw = postData?.pollsData?.imageUrlsStr ?? postData?.imageUrl ?? "";
    return raw.split(",").filter(Boolean);
  }, [postData]);

  /* carousel  */
  const carouselData = useMemo(
    () => images.map((uri, idx) => ({ id: `${idx}`, imagePath: uri })),
    [images]
  );
  const carouselModalRef = useRef<ModalRefProps>(null);
  const [carouselIndex, setCarouselIndex] = useState(0);
  const [currentIndex, setCurrentIndex] = useState(0);

  const openCarousel = useCallback((index: number) => {
    setCarouselIndex(index);
    carouselModalRef.current?.openModal();
  }, []);

  /*  2 <= images   */
  // const renderPostImages = useCallback(
  //   ({ item, index }: RenderPostImagesProps) => (
  //     <Pressable flex={1} onPress={() => openCarousel(index)}>
  //       <ConditionalRender
  //         condition={false}
  //         ifTrue={<></>}
  //         ifFalse={
  //           <FastImage
  //             source={{ uri: getProfileImageUrl(item) }}
  //             style={{
  //               height: "auto",
  //               // height: 400,
  //               flex: 1,
  //               aspectRatio: 1,
  //             }}
  //             resizeMode={FastImage.resizeMode.cover}
  //           />
  //         }
  //       />
  //       {images.length === 2 && index === 0 && (
  //         <Divider
  //           orientation="vertical"
  //           position="absolute"
  //           right={-3}
  //           w={8}
  //           h="100%"
  //           bg={colors.white}
  //         />
  //       )}
  //     </Pressable>
  //   ),
  //   [images, openCarousel]
  // );

  //  render conditionally based on images length
  return (
    <VStack>
      {images.length > 0 && (
        <VStack bg={newDesignColors.white}>
          <Carousel
            width={width}
            height={375}
            data={images}
            scrollAnimationDuration={500}
            enabled={images.length === 1 ? false : true}
            pagingEnabled={true}
            onSnapToItem={(index) => setCurrentIndex(index)}
            onConfigurePanGesture={(gestureChain) =>
              images.length > 1
                ? gestureChain.activeOffsetX([-10, 10]).failOffsetY([-5, 5])
                : gestureChain.enabled(false)
            }
            renderItem={({ item, index }) => (
              <Pressable
                onPress={() => {
                  // openCarousel(index)
                  navigation.navigate("PostPollDetailsScreen", {
                    selectedIndex: index,
                    postData,
                    onPressComment,
                    onSuccess,
                  });
                }}
                flex={1}
                w={width}
              >
                {Platform.OS !== "web" ? (
                  <FastImage
                    source={{ uri: getProfileImageUrl(item) }}
                    style={{
                      height: "auto",
                      flex: 1,
                    }}
                    resizeMode={FastImage.resizeMode.cover}
                  />
                ) : (
                  <Image
                    source={{ uri: getProfileImageUrl(item) }}
                    style={{
                      height: 375,
                      flex: 1,
                      width: "100%",
                    }}
                  />
                )}
              </Pressable>
            )}
          />
          {images?.length > 1 && (
            <HStack justifyContent="center" alignItems="center" gap={4} mt={13}>
              {images?.map((_, index) => (
                <Box
                  key={index}
                  width={6}
                  height={6}
                  borderRadius={6}
                  bg={
                    currentIndex === index
                      ? colors.primaryColor1
                      : colors.dividerColor
                  }
                />
              ))}
            </HStack>
          )}
        </VStack>
      )}

      <CarouselModal
        ref={carouselModalRef}
        data={carouselData}
        defaultIndex={carouselIndex}
      />
    </VStack>
  );
};
