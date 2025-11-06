import { FlatList, Image, Pressable, View } from "@gluestack-ui/themed";
import React, { useCallback, useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { Platform } from "react-native";
import YoutubePlayer from "react-native-youtube-iframe";
import { useSelector } from "react-redux";
import YouTube from "react-youtube";
import { getAlbumByIdThunk } from "../../api/thunks/leaguesThunk";
import { ModalRefProps } from "../../interfaces/commonInterfaces";
import { CarouselDataProps } from "../../screens/GalleryScreen/GalleryScreen.interfaces";
import { getAlbumsById } from "../../store/selector";
import { dispatch } from "../../store/store";
import { newDesignColors } from "../../styles/colors";
import { getIdFromYoutubeUrl, getProfileImageUrl } from "../../utils/common";
import { CarouselModal } from "../CarouselModal";
import { ConditionalRender } from "../ConditionalRender";
import { EmptyDataComponent } from "../EmptyDataComponent";
import LoaderComponent from "../LoaderComponent";
import { EachAlbumProps, RenderAlbumsByIdProps } from "./EachAlbum.interface";

const opts = {
  height: "84",
  width: `100%`,
  // playerVars: {
  //   // https://developers.google.com/youtube/player_parameters
  //   autoplay: 1,
  // },
};

export const EachAlbum = ({
  navigation,
  route,
}: EachAlbumProps<"Each album">) => {
  const { t } = useTranslation();

  const { albumId, clubId } = route?.params ?? {};
  const albumsById = useSelector(getAlbumsById);

  const [loading, setLoading] = useState(true);
  const [carouselData, setCarouselData] = useState<CarouselDataProps>({
    data: [],
    defaultIndex: 0,
  });
  const carouselModalRef = useRef<ModalRefProps>(null);

  const renderAlbumsById = useCallback(
    ({ item, index }: RenderAlbumsByIdProps) => {
      if (item?.videoLink) {
        const videoId = getIdFromYoutubeUrl(item.videoLink);
        return (
          <Pressable
            w={"30%"}
            m={5}
            bg={newDesignColors.white}
            borderWidth={1}
            borderColor={newDesignColors.borderColor}
            borderRadius={10}
            overflow="hidden" // Ensure the player stays within bounds
            onPress={() => {
              setCarouselData((prev) => ({ ...prev, defaultIndex: index }));
              carouselModalRef.current?.openModal();
            }}
          >
            {Platform.OS === "web" ? (
              <YouTube videoId={videoId} opts={opts} />
            ) : (
              <YoutubePlayer
                height={84}
                width={"100%"} // Ensure it fills the container
                play={false}
                videoId={videoId}
              />
            )}
          </Pressable>
        );
      } else {
        return (
          <Pressable
            w={"30%"}
            m={5}
            bg={newDesignColors.white}
            borderWidth={1}
            borderColor={newDesignColors.borderColor}
            borderRadius={10}
            onPress={() => {
              setCarouselData((prev) => ({ ...prev, defaultIndex: index }));
              carouselModalRef.current?.openModal();
            }}
          >
            <Image
              source={{ uri: getProfileImageUrl(item?.imagePath) }}
              alt=""
              w={"100%"}
              h={84}
              borderRadius={10}
            />
          </Pressable>
        );
      }
    },
    []
  );

  const getDataHandler = async () => {
    if (albumId && clubId) {
      setLoading(true);
      await dispatch(getAlbumByIdThunk({ albumId, clubId }));
      setLoading(false);
    }
  };

  const carouselDataHandler = () => {
    const data = albumsById?.map((photo) => {
      const { photoId, description, imagePath, videoLink } = photo;

      let videoUrl: string | undefined;

      // Extract video URL from the description if it exists
      const videoUrlMatch = description?.match(/video-(https?:\/\/[^\|]*)/);
      if (videoUrlMatch) {
        const url = videoUrlMatch[1];

        // Check for YouTube URLs and extract the video ID
        const youtubeMatch = url.match(/(?:v=|\/)([a-zA-Z0-9_-]{11})/);
        if (youtubeMatch) {
          videoUrl = youtubeMatch[1]; // Extract YouTube video ID
        }
      }

      return {
        id: photoId.toString(),
        imagePath: imagePath || undefined,
        videoUrl: videoUrl || getIdFromYoutubeUrl(videoLink) || undefined,
      };
    });

    setCarouselData({ data, defaultIndex: 0 });
  };

  useEffect(() => {
    getDataHandler();
  }, []);

  useEffect(() => {
    albumsById && carouselDataHandler();
  }, [albumsById]);

  return (
    <ConditionalRender
      condition={loading}
      ifTrue={<LoaderComponent />}
      ifFalse={
        <ConditionalRender
          condition={(albumsById?.length ?? 0) > 0}
          ifTrue={
            <View>
              <FlatList
                data={albumsById}
                renderItem={renderAlbumsById}
                numColumns={3}
                contentContainerStyle={{
                  paddingHorizontal: 8,
                  paddingVertical: 5,
                }}
              />
              <CarouselModal
                ref={carouselModalRef}
                data={carouselData?.data}
                defaultIndex={carouselData?.defaultIndex}
              />
            </View>
          }
          ifFalse={<EmptyDataComponent title={t("GALLERY_EMPTY_MESSAGE")} />}
        />
      }
    />
  );
};
