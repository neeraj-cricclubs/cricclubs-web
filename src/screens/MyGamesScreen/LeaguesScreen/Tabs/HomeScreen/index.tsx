import {
  Divider,
  Image,
  Pressable,
  Text,
  View,
  VStack,
} from "@gluestack-ui/themed";
import { useIsFocused, useNavigation } from "@react-navigation/native";
import { t } from "i18next";
import React, {
  forwardRef,
  useEffect,
  useImperativeHandle,
  useMemo,
  useRef,
  useState,
} from "react";
import RenderHTML, {
  TDefaultRendererProps,
  TNode,
} from "react-native-render-html";
import { useSelector } from "react-redux";
import { fonts } from "../../../../../../config/tokens";
import {
  getArticlesThunk,
  getNewsThunk,
  getNumbersThunk,
  getPostsByLeaguePageThunk,
  getSponsorThunk,
} from "../../../../../api/thunks/leaguesThunk";
import { ConditionalRender } from "../../../../../components/ConditionalRender";
import LoaderComponent from "../../../../../components/LoaderComponent";
import { SeriesList } from "../../../../../interfaces/LeaguesInterface";
import {
  getBlogs,
  getLeagueDetails,
  getLeaguesSeriesList,
  getNews,
  getSelectedLeague,
  getSponsors,
} from "../../../../../store/selector";
import { clearNewsData } from "../../../../../store/slices/leaguesSlice";
import { dispatch } from "../../../../../store/store";
import { newDesignColors } from "../../../../../styles/colors";
import { width } from "../../../../../utils/common";
import { RenderBlog } from "./RenderBlog";
import { RenderNews } from "./RenderNews";
import { RenderSponsors } from "./RenderSponsors";
import { SeriesDetails } from "./SeriesDetails";

export const HomeScreen = forwardRef(({}, ref) => {
  const [isLoading, setISLoading] = useState(false);
  const initialRender = useRef(true);

  const isFocused = useIsFocused();
  const navigation = useNavigation();

  const newsList = useSelector(getNews);
  const blogsList = useSelector(getBlogs);
  const sponsorsList = useSelector(getSponsors);
  const leagueDetails = useSelector(getLeagueDetails);
  const seriesList = useSelector(getLeaguesSeriesList);
  const selectedLeague = useSelector(getSelectedLeague);

  const matchingSeries = useMemo(
    () =>
      seriesList?.find(
        (series: SeriesList) =>
          series?.seriesName === leagueDetails?.currentSeries
      ),
    [seriesList, leagueDetails]
  );

  const getData = async () => {
    initialRender.current && !leagueDetails && setISLoading(true);
    // dispatch(clearLeaguesData({}));

    await Promise.all([
      dispatch(
        getNewsThunk({
          clubId: Number(selectedLeague?.clubId),
          limit: 10,
          offSet: newsList?.length,
        })
      ),
      dispatch(
        getArticlesThunk({ clubId: Number(selectedLeague?.clubId), limit: 10 })
      ),
      dispatch(getSponsorThunk({ clubId: Number(selectedLeague?.clubId) })),
      dispatch(
        getPostsByLeaguePageThunk({
          clubId: Number(selectedLeague?.clubId),
          limit: 10,
        })
      ),
      dispatch(
        getNumbersThunk({
          clubId: Number(selectedLeague?.clubId),
          seriesId: Number(matchingSeries?.seriesID),
        })
      ),
    ]);

    initialRender.current = false;

    setISLoading(false);
  };

  useEffect(() => {
    if (isFocused) {
      getData();
    }
  }, [isFocused]);

  useImperativeHandle(
    ref,
    () => {
      return {
        onRefresh: () => {
          dispatch(clearNewsData({}));
          setTimeout(() => {
            getData();
          }, 300);
        },
      };
    },
    []
  );

  return (
    // <ConditionalRender
    //   condition={isFocused}
    //   ifTrue={
    <ConditionalRender
      condition={isLoading}
      ifTrue={
        <View h={200}>
          <LoaderComponent />
        </View>
      }
      ifFalse={
        <View flex={1}>
          <VStack
            my={5}
            mx={13}
            pt={10}
            px={13}
            rounded={15}
            borderWidth={1}
            borderColor={newDesignColors.borderColor}
            bg={newDesignColors.white}
          >
            {/* <Text variant="mediumText11DotColor">{t("CURRENT_SERIES")}</Text>
          
            <Pressable
              onPress={() => {
                navigation.navigate("LeagueSeriesTabs", {
                  seriesId: matchingSeries?.seriesID,
                });
              }}
            >
              <Text mt={6} variant="semiBoldText12Black">
                {leagueDetails?.currentSeries ?? "-"}
              </Text>
            </Pressable>
            <Divider h={1} bg={newDesignColors.borderColor} my={12} /> */}
            <Text variant="mediumText11DotColor" mb={2}>
              {t("ABOUT")}
            </Text>
            <RenderHTML
              contentWidth={width}
              source={{
                html: leagueDetails?.aboutClub || "<p>No content available</p>",
              }}
              ignoredStyles={["color"]}
              tagsStyles={{
                p: {
                  fontSize: 12,
                  fontWeight: "600",
                  lineHeight: 20,
                  color: newDesignColors.black,
                  fontFamily: fonts.secondary_semi_bold,
                },
                div: {
                  color: newDesignColors.black,
                },
                span: {
                  color: newDesignColors.black,
                },
                body: {
                  color: newDesignColors.black,
                },

                a: {
                  color: "#1e90ff",
                },
              }}
              renderers={{
                img: ({ tnode }: TDefaultRendererProps<TNode>) => {
                  const src = tnode.attributes.src;
                  return (
                    <Image
                      source={{ uri: src }}
                      alt=""
                      style={{
                        resizeMode: "stretch",
                        height: 200,
                        width: "100%",
                      }}
                    />
                  );
                },
              }}
            />
          </VStack>
          <SeriesDetails
            title={t("SERIES_IN_DETAILS")}
            matchingSeries={matchingSeries}
            showButton={false}
            currentSeriesName={leagueDetails?.currentSeries}
          />
          {sponsorsList && sponsorsList?.length > 0 && <RenderSponsors />}
          {newsList && newsList?.length > 0 && (
            <RenderNews clubId={selectedLeague?.clubId as number} />
          )}
          {blogsList && blogsList?.length > 0 && <RenderBlog />}
        </View>
      }
    />
    //   }
    //   ifFalse={<LoaderComponent />}
    // />
  );
});
