import React, {useEffect, useState} from 'react';
import {useSelector} from 'react-redux';
import {getbowlerExtrasAnalysisThunk} from '../../../../api/thunks/playerAnalyticsThunk';
import {ConditionalRender} from '../../../../components/ConditionalRender';
import {CustomizedBarGraph2} from '../../../../components/CustomizedBarGraph';
import LoaderComponent from '../../../../components/LoaderComponent';
import {PlayerAnalyticsHeader} from '../../../../components/PlayerAnalyticsHeader';
import {
  getBowlerExtrasAnalysis,
  getSelectedPlayerId,
} from '../../../../store/selector';
import {dispatch} from '../../../../store/store';
import {ChartAxisDataProps} from '../../../AnalyticsScreen/AnalyticsScreen.interfaces';
import {EmptyChartDataComponent} from '../../EmptyChartDataComponent';
import {colorsObj} from '../../PlayerAnalyticsScreen.helpers';
import { View } from '@gluestack-ui/themed';

export const BowlerExtrasAnalysisChart = () => {
  const selectedPlayerId = useSelector(getSelectedPlayerId);
  const bowlerExtrasAnalysis = useSelector(getBowlerExtrasAnalysis);

  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<string>();

  const getBarchartData = () => {
    let data: ChartAxisDataProps[] = [];
    if (bowlerExtrasAnalysis && Object.keys(bowlerExtrasAnalysis).length > 0) {
      Object?.keys(bowlerExtrasAnalysis).map((item, index) => {
        data.push({
          x: item,
          y: bowlerExtrasAnalysis[item],
          fill: colorsObj?.[index],
        });
      });
    }
    return data;
  };

  const getDataHandler = async () => {
    if (selectedPlayerId) {
      setLoading(true);
      await dispatch(
        getbowlerExtrasAnalysisThunk({playerId: selectedPlayerId, filter}),
      );
      setLoading(false);
    }
  };

  useEffect(() => {
    getDataHandler();
  }, [filter]);

  return (
    <PlayerAnalyticsHeader title="Extras Analysis" getFiltersString={setFilter}>
      <ConditionalRender
        condition={loading}
        ifTrue={
          <View minHeight={400}>
            <LoaderComponent />
          </View>
        }
        ifFalse={
          <ConditionalRender
            condition={getBarchartData()?.length > 0}
            ifTrue={
              <CustomizedBarGraph2
                data={[getBarchartData()]}
                xAxisLabel="Wides"
                yAxisLabel="No.Of Times"
              />
            }
            ifFalse={<EmptyChartDataComponent />}
          />
        }
      />
    </PlayerAnalyticsHeader>
  );
};
