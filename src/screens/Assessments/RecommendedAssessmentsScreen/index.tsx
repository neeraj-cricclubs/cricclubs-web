import { FlatList, Text } from "@gluestack-ui/themed";
import { unwrapResult } from "@reduxjs/toolkit";
import { t } from "i18next";
import React, { useCallback, useEffect, useState } from "react";
import { getAssessmentsThunk } from "../../../api/thunks/assessmentsThunk";
import { AssessmentCard } from "../../../components/Assessments/AssessmentCard";
import { EmptyDataComponent } from "../../../components/EmptyDataComponent";
import LoaderComponent from "../../../components/LoaderComponent";
import { dispatch } from "../../../store/store";
import { Assessments } from "../Assessments.interfaces";

export const RecommendedAssessmentsScreen = () => {
  const [isLoading, setIsLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [assessments, setAssessments] = useState<Assessments[]>([]);

  const fetchData = async () => {
    const response = await unwrapResult(await dispatch(getAssessmentsThunk()));
    setAssessments(response?.data);
  };

  useEffect(() => {
    (async () => {
      await fetchData();
      setIsLoading(false);
    })();
  }, []);

  const onRefresh = async () => {
    setRefreshing(true);
    await fetchData();
    setRefreshing(false);
  };

  const renderItem = useCallback(
    ({ item }: { item: Assessments }) => <AssessmentCard assessment={item} />,
    []
  );

  const keyExtractor = useCallback(
    (item: Assessments, index: number) => `${item.id}-${index}`,
    []
  );

  if (isLoading) return <LoaderComponent />;

  return (
    <FlatList
      data={assessments}
      renderItem={renderItem}
      keyExtractor={keyExtractor}
      initialNumToRender={5}
      maxToRenderPerBatch={10}
      windowSize={10}
      removeClippedSubviews={true}
      contentContainerStyle={{ paddingTop: 10, paddingBottom: 20 }}
      refreshing={refreshing}
      onRefresh={onRefresh}
      ListHeaderComponent={
        <Text mx={13} mb={10} variant="semiBoldText13Black">
          {t("RECOMMENDED_FOR_YOU")}
        </Text>
      }
      ListEmptyComponent={
        <EmptyDataComponent title={t("NO_ASSESSMENTS_AVAILABLE")} />
      }
    />
  );
};
