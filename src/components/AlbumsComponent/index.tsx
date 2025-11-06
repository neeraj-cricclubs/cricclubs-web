import {
  FlatList,
  HStack,
  ImageBackground,
  Pressable,
  Text,
  View,
  VStack,
} from "@gluestack-ui/themed";
import {
  NavigationProp,
  useIsFocused,
  useNavigation,
} from "@react-navigation/native";
import React, {
  forwardRef,
  useCallback,
  useEffect,
  useImperativeHandle,
  useRef,
  useState,
} from "react";
import LinearGradient from "react-native-linear-gradient";
import { useSelector } from "react-redux";
import Camera from "../../../assets/svgs/camera.svg";
import { getAlbumsThunk } from "../../api/thunks/leaguesThunk";
import { AlbumsDataResponse } from "../../interfaces/LeaguesInterface";
import { AppStackParamList } from "../../routes/AppStack";
import { getAlbums } from "../../store/selector";
import { dispatch } from "../../store/store";
import { newDesignColors } from "../../styles/colors";
import { getNameLetters, getProfileImageUrl } from "../../utils/common";
import { ConditionalRender } from "../ConditionalRender";
import { EmptyDataComponent } from "../EmptyDataComponent";
import LoaderComponent from "../LoaderComponent";
import {
  AlbumsComponentProps,
  RenderAlbumsProps,
} from "./AlbumsComponent.interface";
import { formatDateMonth } from "../../utils/common";

export const AlbumsComponent = forwardRef(
  ({ clubId, teamId, emptyDataString }: AlbumsComponentProps, ref) => {
    const navigation = useNavigation<NavigationProp<AppStackParamList>>();
    const albums = useSelector(getAlbums);
    const [loading, setLoading] = useState(!albums);

    const isFocused = useIsFocused();
    const initialRender = useRef(true);

    const onClickAlbumHandler = useCallback((item: AlbumsDataResponse) => {
      navigation.navigate("Each album", {
        albumId: item?.albumId,
        albumName: item?.name,
        clubId,
      });
    }, []);

    const renderAlbums = useCallback(({ item, index }: RenderAlbumsProps) => {
      return (
        <Pressable
          borderRadius={10}
          w={"48%"}
          mr={index % 2 === 0 ? 5 : 0}
          ml={index % 2 === 0 ? 0 : 5}
          onPress={() => onClickAlbumHandler(item)}
        >
          {/* <View
            style={{
              width: "100%",
              height: 140,
              borderRadius: 10,
              overflow: "hidden",
              alignItems: "center",
              // justifyContent: "center",
            }}
          >
            {!item?.coverPhoto?.imagePath ? (
              <ImageBackground
                source={{
                  uri: getProfileImageUrl(item?.coverPhoto?.imagePath),
                }}
                style={{
                  width: "100%",
                  height: 140,
                }}
                alt=""
                borderRadius={10}
              >
                <LinearGradient
                  colors={["#00000000", "#00000080"]}
                  style={{
                    height: "100%",
                    width: "100%",
                  }}
                />
              </ImageBackground>
            ) : (
              <View
                w={45}
                h={45}
                alignItems="center"
                justifyContent="center"
                borderRadius={45}
                bg={newDesignColors.headerBackGroundColor50Opacity}
              >
                <Text
                  variant="textSemiBold13HeaderBackGroundColor"
                  fontSize={16}
                >
                  {getNameLetters(item?.name ?? "")}
                </Text>
              </View>
            )}
            <LinearGradient
              colors={["#00000000", "#00000080"]}
              style={{
                height: "100%",
                width: "100%",
              }}
            />
          </View> */}
          <View
            style={{
              width: "100%",
              height: 140,
              borderRadius: 10,
              overflow: "hidden",
              alignItems: "center",
              justifyContent: "center", // This centers content vertically
            }}
          >
            {!!item?.coverPhoto?.imagePath ? (
              <ImageBackground
                source={{
                  uri: getProfileImageUrl(item?.coverPhoto?.imagePath),
                }}
                style={{
                  width: "100%",
                  height: 140,
                }}
              >
                <LinearGradient
                  colors={["#00000000", "#00000080"]}
                  style={{
                    height: "100%",
                    width: "100%",
                  }}
                />
              </ImageBackground>
            ) : (
              <View
                w={65}
                h={65}
                alignItems="center"
                justifyContent="center"
                borderRadius={45}
                bg={newDesignColors.primaryColor50Opacity}
              >
                <Text
                  variant="textSemiBold13HeaderBackGroundColor"
                  fontSize={26}
                >
                  {getNameLetters(item?.name ?? "")}
                </Text>
              </View>
            )}

            <LinearGradient
              colors={["#00000000", "#00000080"]}
              style={{
                height: "100%",
                width: "100%",
                position: "absolute", // Ensures it overlays
                top: 0,
                left: 0,
              }}
            />
          </View>

          <HStack
            alignItems="center"
            bg={newDesignColors.primaryColor}
            alignSelf="flex-start"
            py={5}
            px={7}
            gap={4}
            borderRadius={150}
            position="absolute"
            top={7}
            right={7}
          >
            <Camera />
            <Text variant="mediumText9White">{item?.noOfPhotos}</Text>
          </HStack>
          <VStack position="absolute" bottom={10} left={9}>
            <Text variant="semiBoldText12White">{item?.name}</Text>
            <Text variant="mediumText9White" pt={3}>
              {formatDateMonth(item?.albumDate)}
            </Text>
          </VStack>
        </Pressable>
      );
    }, []);

    const getDataHandler = async () => {
      if (clubId || teamId) {
        initialRender.current && !albums && setLoading(true);
        await dispatch(getAlbumsThunk({ clubId, teamId }));
        initialRender.current = false;
        setLoading(false);
      }
    };

    useEffect(() => {
      if (isFocused) {
        getDataHandler();
      }
    }, [clubId]);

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
      <ConditionalRender
        condition={loading}
        ifTrue={
          <View h={200}>
            <LoaderComponent />
          </View>
        }
        ifFalse={
          <ConditionalRender
            condition={(albums?.length ?? 0) > 0}
            ifTrue={
              <View px={13}>
                <FlatList
                  data={albums}
                  renderItem={renderAlbums}
                  numColumns={2}
                  contentContainerStyle={{
                    paddingHorizontal: 13,
                    paddingVertical: 10,
                  }}
                  ItemSeparatorComponent={() => <View h={10} />}
                  columnWrapperStyle={{
                    justifyContent: "space-between",
                  }}
                />
              </View>
            }
            ifFalse={
              <EmptyDataComponent title={emptyDataString ?? ""} hideImage />
            }
          />
        }
      />
    );
  }
);
