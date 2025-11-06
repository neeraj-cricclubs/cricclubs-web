import {View, VStack} from '@gluestack-ui/themed';
import React, {useEffect, useState} from 'react';
import {useSelector} from 'react-redux';
import {getPlayerWicketHaulsThunk} from '../../../../api/thunks/playerAnalyticsThunk';
import {ConditionalRender} from '../../../../components/ConditionalRender';
import {CustomizedBarGraph2} from '../../../../components/CustomizedBarGraph';
import LoaderComponent from '../../../../components/LoaderComponent';
import {PlayerAnalyticsHeader} from '../../../../components/PlayerAnalyticsHeader';
import {
  getplayerWicketHauls,
  getSelectedLeague,
  getSelectedPlayerId,
} from '../../../../store/selector';
import {dispatch} from '../../../../store/store';
import {isAllYValuesAreZeros} from '../../../../utils/chartUtils';
import {ChartAxisDataProps} from '../../../AnalyticsScreen/AnalyticsScreen.interfaces';
import {ChartDescriptionText} from '../../ChartDescriptionText';
import {EmptyChartDataComponent} from '../../EmptyChartDataComponent';
import {colorsObj} from '../../PlayerAnalyticsScreen.helpers';
import {wicketHaulsObj} from './PlayerWicketHaulsChart.helpers';
import {CruxProps} from './PlayerWicketHaulsChart.interfaces';

export const PlayerWicketHaulsChart = () => {
  const selectedPlayerId = useSelector(getSelectedPlayerId);
  const selectedLeague = useSelector(getSelectedLeague);
  const playerWicketHauls = useSelector(getplayerWicketHauls);
  const [filter, setFilter] = useState<string>();

  const [loading, setIsLoading] = useState(false);
  const [crux, setCrux] = useState<CruxProps>({
    wicketHaulsMatches: 0,
    wicketHaulsWickets: '',
  });

  const getWicketsChartData = () => {
    const data: ChartAxisDataProps[] = [];
    if (playerWicketHauls) {
      const clonedPlayerWicketHauls = {...playerWicketHauls};

      delete clonedPlayerWicketHauls?.playerId;

      Object?.keys?.(clonedPlayerWicketHauls ?? {})?.map((item, index) =>
        data.push({
          x: wicketHaulsObj[item],
          y: clonedPlayerWicketHauls?.[item],
          fill: colorsObj[index],
        }),
      );
    }
    return data;
  };

  const getPlayerWicketHaulsAnalytics = () => {
    if (playerWicketHauls && Object.keys(playerWicketHauls).length > 0) {
      const clonedPlayerWicketHauls = {...playerWicketHauls};

      delete clonedPlayerWicketHauls?.playerId;
      let maxWicketHaulsValue = Object.entries(clonedPlayerWicketHauls).reduce(
        (max: any, entry: any) => (entry[1] >= max[1] ? entry : max),
        [0, -Infinity],
      );
      let wicketHaulsWickets = maxWicketHaulsValue[0];
      let wicketHaulsMatches = maxWicketHaulsValue[1];
      setCrux(prev => ({
        ...prev,
        wicketHaulsMatches,
        wicketHaulsWickets: wicketHaulsObj[wicketHaulsWickets],
      }));
    }
  };

  const getDataHandler = async () => {
    if (selectedPlayerId && selectedLeague) {
      setIsLoading(true);
      await dispatch(
        getPlayerWicketHaulsThunk({
          clubId: selectedLeague?.clubId,
          playerId: selectedPlayerId,
          filter,
        }),
      );
      setIsLoading(false);
    }
  };

  useEffect(() => {
    playerWicketHauls && getPlayerWicketHaulsAnalytics();
  }, [playerWicketHauls]);

  useEffect(() => {
    getDataHandler();
  }, [filter]);

  return (
    <PlayerAnalyticsHeader title="Wicket Hauls" getFiltersString={setFilter}>
      <ConditionalRender
        condition={loading}
        ifTrue={
          <View minHeight={400}>
            <LoaderComponent />
          </View>
        }
        ifFalse={
          <ConditionalRender
            condition={
              !isAllYValuesAreZeros(getWicketsChartData()) &&
              getWicketsChartData()?.length > 0
            }
            ifTrue={
              <VStack>
                <CustomizedBarGraph2 data={[getWicketsChartData()]} />
                {(crux?.wicketHaulsMatches ?? 0) > 0 && (
                  <ChartDescriptionText
                    text={`Best wicket haul ${crux?.wicketHaulsMatches} in ${crux?.wicketHaulsWickets}`}
                  />
                )}
              </VStack>
            }
            ifFalse={<EmptyChartDataComponent />}
          />
        }
      />
    </PlayerAnalyticsHeader>
  );
};
