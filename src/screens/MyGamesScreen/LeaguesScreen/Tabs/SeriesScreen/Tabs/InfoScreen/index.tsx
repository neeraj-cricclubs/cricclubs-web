import { RefreshControl, ScrollView, View } from "@gluestack-ui/themed";
import { useFocusEffect, useIsFocused } from "@react-navigation/native";
import { t } from "i18next";
import React, {
  forwardRef,
  useCallback,
  useImperativeHandle,
  useRef,
  useState,
} from "react";
import { useSelector } from "react-redux";
import { getNumbersThunk } from "../../../../../../../api/thunks/leaguesThunk";
import { ConditionalRender } from "../../../../../../../components/ConditionalRender";
import LoaderComponent from "../../../../../../../components/LoaderComponent";
import {
  getNumbers,
  getSelectedLeague,
} from "../../../../../../../store/selector";
import { dispatch } from "../../../../../../../store/store";
import { newDesignColors } from "../../../../../../../styles/colors";
import { SeriesDetails } from "../../../HomeScreen/SeriesDetails";

export const InfoScreen = forwardRef(
  ({ seriesId }: { seriesId: number }, ref) => {
    const selectedLeague = useSelector(getSelectedLeague);
    const numbersData = useSelector(getNumbers) || {};
    const isFocused = useIsFocused();

    const [isLoading, setIsLoading] = useState(false);
    const initialRender = useRef(true);

    const getData = async () => {
      initialRender.current && !numbersData && setIsLoading(true);

      await dispatch(
        getNumbersThunk({
          clubId: Number(selectedLeague?.clubId),
          seriesId: Number(seriesId),
        })
      );
      initialRender.current = false;

      setIsLoading(false);
    };

    useFocusEffect(
      useCallback(() => {
        getData();
      }, [])
    );

    useImperativeHandle(
      ref,
      () => {
        return {
          onRefresh: getData,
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
          <ScrollView
            flex={1}
            refreshControl={
              <RefreshControl
                refreshing={isLoading}
                onRefresh={() => getData()}
                colors={[newDesignColors?.primaryColor]}
              />
            }
          >
            <SeriesDetails title={t("SERIES_IN_NUMBERS")} showButton={true}  hideCurrentSeries={true} />
          </ScrollView>
        }
      />

      //   }
      //   ifFalse={<LoaderComponent />}
      // />
    );
  }
);
