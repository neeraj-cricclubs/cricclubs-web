import {
  FlatList,
  HStack,
  Image,
  Pressable,
  Text,
  useToast,
  View,
  VStack,
} from "@gluestack-ui/themed";
import {
  NavigationProp,
  useIsFocused,
  useNavigation,
} from "@react-navigation/native";
import { unwrapResult } from "@reduxjs/toolkit";
import { capitalize } from "lodash";
import React, {
  forwardRef,
  useCallback,
  useEffect,
  useImperativeHandle,
  useMemo,
  useRef,
  useState,
} from "react";
import { useTranslation } from "react-i18next";
import { Platform } from "react-native";
import { useSelector } from "react-redux";
import { getSeriesListThunk } from "../../../../../api/thunks/leaguesThunk";
import {
  deleteDivisionThunk,
  deleteStandardSeriesThunk,
} from "../../../../../api/thunks/manageSeriesThunk";
import {
  ActionSheetComponent,
  ActionSheetComponentRefProps,
} from "../../../../../components/ActionSheetComponent";
import { Avatar } from "../../../../../components/Avatar";
import { ConditionalRender } from "../../../../../components/ConditionalRender";
import CustomButton from "../../../../../components/CustomButton";
import { DeleteModal } from "../../../../../components/DeleteModal";
import { EmptyDataComponent } from "../../../../../components/EmptyDataComponent";
import LoaderComponent from "../../../../../components/LoaderComponent";
import { ShowToast } from "../../../../../components/ShowToast";
import { SeriesList } from "../../../../../interfaces/LeaguesInterface";
import { AppStackParamList } from "../../../../../routes/AppStack";
import { AddIcon } from "../../../../../routes/LeagueTabs";
import {
  getCanCreateSeries,
  getLeaguesSeriesList,
  getSelectedGlobalSeries,
  getSelectedGlobalYear,
  getSelectedLeague,
  getSkipLogin,
} from "../../../../../store/selector";
import { setSelectedSeries } from "../../../../../store/slices/filterSlice";
import {
  setLeagueTeamFilter,
  setMatchesResultFilter,
} from "../../../../../store/slices/leaguesSlice";
import { dispatch } from "../../../../../store/store";
import { newDesignColors } from "../../../../../styles/colors";
import {
  encrypt,
  getParentSeriesIds,
  width,
  formatDate,
  formatUnixDate,
} from "../../../../../utils/common";

let FastImage: any;
if (Platform.OS !== "web") {
  FastImage = require("react-native-fast-image").default;
}

export const SeriesScreen = forwardRef(
  (
    {
      emptyDataString,
      onPressCreateSeries,
    }: { emptyDataString?: string; onPressCreateSeries?: () => void },
    ref
  ) => {
    const { t } = useTranslation();

    const seriesList = useSelector(getLeaguesSeriesList) || [];
    const skipLogin = useSelector(getSkipLogin);
    const canCreateSeries = useSelector(getCanCreateSeries);

    const selectedYearGlobal = useSelector(getSelectedGlobalYear);
    const selectedSeriesGlobal = useSelector(getSelectedGlobalSeries);

    const toast = useToast();

    const selectedLeague = useSelector(getSelectedLeague);
    const navigation = useNavigation<NavigationProp<AppStackParamList>>();
    const isFocused = useIsFocused();
    const [showActionSheet, setShowActionSheet] = useState<{
      show: boolean;
      selectedItem?: SeriesList;
    }>({
      show: false,
      selectedItem: undefined,
    });
    const [parentSeriesIds, setParentSeriesIds] = useState<number[]>([]);
    const [deleteModalProps, setDeleteModalProps] = useState<{
      show: boolean;
      data: any;
      type: "series" | "Advanced series" | "division";
    }>({ show: false, data: {}, type: "series" });
    const initialRender = useRef(true);
    const actionSheetRef = useRef<ActionSheetComponentRefProps>();

    const actionSheetItems = () => {
      const seriesId = showActionSheet?.selectedItem?.seriesID;
      const parentSeriesId = showActionSheet?.selectedItem?.parentSeriesId;
      const canUpdate = showActionSheet?.selectedItem?.canUpdate && !skipLogin;
      const canDelete = showActionSheet?.selectedItem?.canDelete && !skipLogin;

      return parentSeriesIds?.includes(seriesId || 0)
        ? [
            {
              title: "View Adavanced Series",
              action: () => {
                if (!seriesId) return;

                dispatch(
                  setLeagueTeamFilter({
                    seriesId: {
                      id: seriesId,
                      value: showActionSheet?.selectedItem?.seriesName || "",
                    },
                  })
                );

                dispatch(
                  setSelectedSeries({
                    id: seriesId,
                    seriesName: showActionSheet?.selectedItem?.seriesName || "",
                  })
                );
                dispatch(
                  setMatchesResultFilter({
                    seriesId,
                  })
                );
                navigation.navigate("LeagueSeriesTabs", {
                  seriesId,
                });
              },
            },
            canUpdate && {
              title: "Update Adavanced Series",
              action: () => {
                if (!seriesId) return;
                navigation.navigate("ManageAdvancedSeriesScreen", {
                  mode: "Edit",
                  seriesId: String(seriesId),
                });
              },
            },
            canUpdate && {
              title: "Add Division",
              action: () => {
                if (!seriesId) return;
                navigation.navigate("ManageSeriesScreen", {
                  mode: "Add",
                  type: "division",
                  seriesId: String(seriesId),
                });
              },
            },
          ].filter(Boolean)
        : parentSeriesId && parentSeriesId !== 0
        ? [
            {
              title: "View Division",
              action: () => {
                if (!seriesId) return;

                dispatch(
                  setLeagueTeamFilter({
                    seriesId: {
                      id: seriesId,
                      value: showActionSheet?.selectedItem?.seriesName || "",
                    },
                  })
                );

                dispatch(
                  setSelectedSeries({
                    id: seriesId,
                    seriesName: showActionSheet?.selectedItem?.seriesName || "",
                  })
                );
                dispatch(
                  setMatchesResultFilter({
                    seriesId,
                  })
                );
                navigation.navigate("LeagueSeriesTabs", {
                  seriesId,
                });
              },
            },

            canUpdate && {
              title: "Edit Division",
              action: () => {
                navigation.navigate("ManageSeriesScreen", {
                  mode: "Edit",
                  type: "division",
                  seriesId: String(parentSeriesId),
                  divisionId: String(seriesId),
                });
              },
            },
            canDelete && {
              title: "Delete Division",
              action: async () => {
                setDeleteModalProps((prev) => ({
                  ...prev,
                  show: true,
                  type: "division",
                  data: {
                    leagueId: encrypt(String(selectedLeague?.clubId)),
                    seriesId: encrypt(String(parentSeriesId)),
                    divisionId: encrypt(String(seriesId)),
                  },
                }));
              },
            },
          ].filter(Boolean)
        : [
            {
              title: "View Series",
              action: () => {
                if (!seriesId) return;

                dispatch(
                  setLeagueTeamFilter({
                    seriesId: {
                      id: seriesId,
                      value: showActionSheet?.selectedItem?.seriesName || "",
                    },
                  })
                );

                dispatch(
                  setSelectedSeries({
                    id: seriesId,
                    seriesName: showActionSheet?.selectedItem?.seriesName || "",
                  })
                );
                dispatch(
                  setMatchesResultFilter({
                    seriesId,
                  })
                );
                navigation.navigate("LeagueSeriesTabs", {
                  seriesId,
                });
              },
            },
            canUpdate && {
              title: "Edit Series",
              action: () => {
                if (!seriesId) return;
                navigation.navigate("ManageSeriesScreen", {
                  mode: "Edit",
                  type: "standard",
                  seriesId: String(seriesId),
                });
              },
            },
            canDelete && {
              title: "Delete Series",
              action: async () => {
                setDeleteModalProps((prev) => ({
                  ...prev,
                  show: true,
                  type: "series",
                  data: {
                    leagueId: encrypt(String(selectedLeague?.clubId)),
                    seriesId: encrypt(String(seriesId)),
                  },
                }));
              },
            },
          ].filter(Boolean);
    };

    const [loading, setLoading] = useState(!seriesList);

    const filteredSeriesList = useMemo(() => {
      if (!selectedYearGlobal || selectedYearGlobal === "All Years") {
        return seriesList;
      }

      return seriesList.filter(
        (series: SeriesList) =>
          Number(series.year) === Number(selectedYearGlobal)
      );
    }, [seriesList, selectedYearGlobal]);

    const renderItem = useCallback(
      ({ item, index }: { item: SeriesList; index: number }) => (
        <Pressable
          p={10}
          key={index}
          rounded={15}
          borderWidth={1}
          bg={newDesignColors.white}
          borderColor={newDesignColors.borderColor}
          mb={10}
          onPress={() => {
            // actionSheetRef.current?.setActionItems(actionSheetItems(item));
            actionSheetRef.current?.open();

            setShowActionSheet((prev) => ({
              ...prev,
              show: true,
              selectedItem: item,
            }));
          }}
        >
          <HStack alignItems="center" justifyContent="space-between">
            <HStack gap={10} alignItems="center">
              <Avatar
                size={45}
                fontSize={14}
                title={item?.seriesName}
                logoFilePath={item?.logo_file_path}
              />

              <VStack gap={7}>
                <Text maxWidth={width - 111} variant="semiBoldText12Black">
                  {`${item?.seriesName} ${
                    item?.parentSeriesName ? `(${item?.parentSeriesName})` : ""
                  } `}
                </Text>
                <HStack alignItems="center">
                  <Text variant="mediumText11DotColor">
                    {t("SERIES_TYPE")}:{" "}
                  </Text>
                  <Text maxWidth={width - 184} variant="mediumText11">
                    {item?.seriesType}
                  </Text>
                </HStack>
                <HStack alignItems="center">
                  <Text variant="mediumText11DotColor">
                    {t("SERIES_DATE")}:{" "}
                  </Text>
                  <Text maxWidth={width - 184} variant="mediumText11">
                    {formatUnixDate(item?.startDate)}
                  </Text>
                </HStack>
              </VStack>
            </HStack>

            <Image
              source={require("../../../../../../assets/icons/more.png")}
              style={{ height: 18, width: 16 }}
            />
          </HStack>
        </Pressable>
      ),
      [seriesList, parentSeriesIds]
    );

    const getDataHandler = useCallback(async () => {
      if (selectedLeague) {
        initialRender.current && !seriesList && setLoading(true);
        await dispatch(getSeriesListThunk({ clubId: selectedLeague?.clubId }));
        initialRender.current = false;
        setLoading(false);
      }
    }, [selectedLeague]);

    useEffect(() => {
      getDataHandler();
    }, [isFocused]);

    useEffect(() => {
      if (seriesList && seriesList?.length > 0) {
        setParentSeriesIds(getParentSeriesIds(seriesList));
      }
    }, [seriesList]);

    const deleteStandardSeriesHandler = async () => {
      setLoading(true);
      const response = await unwrapResult(
        await dispatch(deleteStandardSeriesThunk(deleteModalProps?.data))
      );
      if (response?.error) {
        ShowToast({
          title: response?.message?.text,
          toast,
          variant: "Error",
        });
      } else {
        ShowToast({
          title: response?.message?.text,
          toast,
          variant: "Success",
        });
      }
      getDataHandler();
      deleteModalCloseHandler();
    };

    const deleteDivisionHandler = async () => {
      setLoading(true);
      const response = await unwrapResult(
        await dispatch(deleteDivisionThunk(deleteModalProps?.data))
      );
      if (response?.error) {
        ShowToast({
          title: response?.message?.text,
          toast,
          variant: "Error",
        });
      } else {
        ShowToast({
          title: response?.message?.text,
          toast,
          variant: "Success",
        });
      }
      getDataHandler();
      deleteModalCloseHandler();
    };

    const deleteModalCloseHandler = useCallback(() => {
      setDeleteModalProps((prev) => ({ ...prev, show: false }));
    }, []);

    const onClickDeleteConfirmHandler = () => {
      if (deleteModalProps?.type === "division") {
        deleteDivisionHandler();
      } else if (deleteModalProps?.type === "series") {
        deleteStandardSeriesHandler();
      }
    };

    const keyExtractor = useCallback((item, index) => `${index}`, []);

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
          <VStack flex={1} position="relative">
            <FlatList
              px={13}
              data={filteredSeriesList ?? []}
              renderItem={renderItem}
              keyExtractor={keyExtractor}
              ListEmptyComponent={
                <View justifyContent="center" alignItems="center" flex={1}>
                  <EmptyDataComponent title={emptyDataString ?? ""} hideImage />
                  {canCreateSeries === 1 && !skipLogin && (
                    <CustomButton
                      title={t("CREATE_SERIES")}
                      onPress={onPressCreateSeries}
                      textVariant="semiBoldText12White"
                      prefix={<AddIcon />}
                    />
                  )}
                </View>
              }
            />
            <ActionSheetComponent
              actionSheetItems={actionSheetItems()}
              ref={actionSheetRef}
            />

            {deleteModalProps?.show && (
              <DeleteModal
                showModal={deleteModalProps?.show}
                description={`Are you sure you want to delete this ${capitalize(
                  deleteModalProps?.type
                )}`}
                onClickCancel={deleteModalCloseHandler}
                onClose={deleteModalCloseHandler}
                onClickOk={onClickDeleteConfirmHandler}
              />
            )}
          </VStack>
        }
      />
    );
  }
);
