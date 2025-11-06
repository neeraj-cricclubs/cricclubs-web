export const convertDataToBarTypeChart = (
  insights: any,
  dataSetLabel1: string,
  dataSetLabel2: string,
  includePercentage: boolean,
) => {
  const datasetObj1 = {};
  const datasetObj2 = {};

  // also if includePercentage is true, this needs to convert data in percentage to returns data in 'datasetObjInPercentage'
  const datasetObjInPercentage = {};

  // to show percentage, that should be calculated from sum of all totals
  const totalOfAllTotal = insights?.reduce(function (
    accumulator,
    currentValue,
  ) {
    return accumulator + currentValue[dataSetLabel1];
  },
  0);

  for (const key in insights) {
    if (insights.hasOwnProperty(key)) {
      // as a key add labels, example: ['1s', '2s'] and as value dataSetLabel1, dataSetLabel2
      datasetObj1[insights[key].runs + 's'] = insights[key][dataSetLabel1];
      datasetObj2[insights[key].runs + 's'] = insights[key][dataSetLabel2];

      if (includePercentage && insights[key].runs && totalOfAllTotal) {
        // using formula: (Runs scored in a particular type)*100/(Total runs scored by the player)
        const perc = (insights[key][dataSetLabel1] * 100) / totalOfAllTotal;
        datasetObjInPercentage[insights[key].runs + 's'] = perc;
      }
    }
  }
  // send both
  return {datasetObj1, datasetObj2, datasetObjInPercentage};
};
