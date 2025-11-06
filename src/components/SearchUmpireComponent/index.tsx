import { HStack, Image, Text, View } from "@gluestack-ui/themed";
import { unwrapResult } from "@reduxjs/toolkit";
import { FormikProps } from "formik";
import { t } from "i18next";
import { capitalize } from "lodash";
import React, { useCallback, useEffect, useState } from "react";
import { useSelector } from "react-redux";
import {
  getTeamPlayersThunk,
  getUmpiresForSeriesThunk,
} from "../../api/thunks/createMatchThunk";
import { FixtureList } from "../../interfaces/LeaguesInterface";
import { IdValue } from "../../interfaces/ScoringInterface";
import { getSelectedFixtureDetails } from "../../store/selector";
import {
  setSearchByInRedux,
  setUmpire1,
  setUmpire1TeamId,
  setUmpire2,
  setUmpire2TeamId,
} from "../../store/slices/createMatchSlice";
import { dispatch, ReducerState } from "../../store/store";
import { newDesignColors } from "../../styles/colors";
import { useGlSelector } from "../../utils/perf-improvement/gl-redux/gl-redux";
import { PLAYER, TEAM, UMPIRE } from "../../utils/strings";
import { ConditionalRender } from "../ConditionalRender";
import { FormComponent } from "../FormComponent";
import LoaderComponent from "../LoaderComponent";
import { SelectModalComponent } from "../SelectModalComponent";
import { DataItem } from "./interface";
import { RadioButtonGroup } from "./RadioButtonGroup";
import { FormValues } from "./SearchUmpireComponent.interface";

const data: DataItem[] = [
  { id: 1, label: UMPIRE, value: UMPIRE },
  { id: 2, label: PLAYER, value: PLAYER },
  { id: 3, label: TEAM, value: TEAM },
];

interface SearchUmpireComponentProps {
  umpire1Name: string | null;
  umpire2Name: string | null;
}

export const SearchUmpireComponent = ({
  umpire1Name,
  umpire2Name,
}: SearchUmpireComponentProps) => {
  const umpireOne = useSelector(
    (state: ReducerState) => state.createMatch.umpire1
  );
  const umpireTwo = useSelector(
    (state: ReducerState) => state.createMatch.umpire2
  );
  const selectedFixtureDetails = useGlSelector(getSelectedFixtureDetails);
  const matchDetails = useSelector(
    (state: ReducerState) => state.createMatch?.matchDetails
  );

  const umpire1TeamId = useSelector(
    (state: ReducerState) => state.createMatch.umpire1TeamId
  );
  const umpire2TeamId = useSelector(
    (state: ReducerState) => state.createMatch.umpire2TeamId
  );

  const [searchBy, setSearchBy] = useState<DataItem>(data[0]);
  const [firstUmpire, setFirstUmpire] = useState(umpire1Name ?? "");
  const [secondUmpire, setSecondUmpire] = useState(umpire2Name ?? "");
  const [umpire1TeamPlayers, setUmpire1TeamPlayers] = useState([]);
  const [umpire2TeamPlayers, setUmpire2TeamPlayers] = useState([]);
  const [isUmpire1ModalOpen, setISUmpire1ModalOpen] = useState(false);
  const [isUmpire2ModalOpen, setISUmpire2ModalOpen] = useState(false);
  const [umpire1TeamPlayerId, setUmpire1TeamPlayerId] = useState();
  const [umpire2TeamPlayerId, setUmpire2TeamPlayerId] = useState();
  const [values, setValues] = useState<FormValues>({});
  const [formInstance, setFormInstance] = useState<FormikProps<FormValues>>();
  const [initialValues, setInitialValues] = useState<FormValues>({});

  const [loading, setLoading] = useState(false);

  const getUmpires = (data: FixtureList) => {
    const umpires = [];

    for (let i = 1; i <= 2; i++) {
      const teamId = data[`umpire${i}TeamId` as keyof FixtureList];
      const tpId = data[`umpireTP${i}Id` as keyof FixtureList];
      let entityId = tpId || data[`umpire${i}Id` as keyof FixtureList];

      // Determine entity type
      let entityType = "";
      if (teamId) {
        entityType = "team";
      } else if (entityId) {
        entityType = "umpire";
      }

      const entityText =
        data[`umpire${i}Name` as keyof FixtureList] ||
        data[`umpire${i}TeamName` as keyof FixtureList];

      // Add object to umpires array if it has a valid entityId or entityText
      if (entityId || entityText) {
        umpires.push({
          entityType,
          entityId:
            teamId !== 0
              ? String(teamId)
              : entityId
              ? String(entityId) || ""
              : "",
          teamId: teamId !== 0 ? teamId.toString() : "",
          entityText: entityText || "",
          teamPlayerOptions: [],
          umpireOptions: [],
          teamPlayerId:
            entityType === "team"
              ? tpId && tpId !== ""
                ? String(tpId)
                : String(data[`umpire${i}Id` as keyof FixtureList]) &&
                  String(data[`umpire${i}Id` as keyof FixtureList]) !== ""
                ? String(data[`umpire${i}Id` as keyof FixtureList])
                : ""
              : "",
        });
      } else {
        umpires.push({
          entityType: UMPIRE,
          entityId: "",
          teamId: "",
          entityText: "",
          teamPlayerOptions: [],
          umpireOptions: [],
          teamPlayerId: "",
        });
      }
    }

    return umpires;
  };

  const onChangeUmpireOne = useCallback(
    async (data: { id: number; value: string }) => {
      if (searchBy?.value === TEAM) {
        dispatch(setUmpire1(null));
        dispatch(setUmpire1TeamId(data));
        const res = await unwrapResult(
          await dispatch(
            getTeamPlayersThunk({
              clubId: selectedFixtureDetails?.clubId ?? 0,
              teamId: data?.id,
            })
          )
        );

        if (res.responseState) {
          const transformedPlayers = res?.data?.teamPlayers?.map((player) => ({
            id: Number(player.playerID),
            value: `${player.firstName} ${player.lastName}`,
          }));

          setUmpire1TeamPlayers(transformedPlayers);
        }
      } else {
        dispatch(setUmpire1(data));
        setFirstUmpire(data?.id);
        dispatch(setUmpire1TeamId(null));
        setUmpire1TeamPlayerId(undefined);
      }
    },
    [dispatch, searchBy, selectedFixtureDetails]
  );

  const onChangeUmpire = useCallback(
    (umpire: "1" | "2", data: { id: number; value: string }) => {
      if (umpire === "1") {
        if (searchBy?.value === TEAM) {
          // dispatch(setUmpire1(null));
          dispatch(setUmpire1TeamId(data));
        } else {
          dispatch(setUmpire1(data));
          dispatch(setUmpire1TeamId(null));
        }
      } else {
        if (searchBy?.value === TEAM) {
          dispatch(setUmpire2TeamId(data));
        } else {
          dispatch(setUmpire2(data));
          dispatch(setUmpire2TeamId(null));
        }
      }
    },
    [dispatch, searchBy, selectedFixtureDetails, matchDetails]
  );

  const onChangeUmpireTwo = useCallback(
    async (data: { id: number; value: string }) => {
      if (searchBy?.value === TEAM) {
        dispatch(setUmpire2TeamId(data));
        const res = await unwrapResult(
          await dispatch(
            getTeamPlayersThunk({
              clubId: selectedFixtureDetails?.clubId ?? 0,
              teamId: data?.id,
            })
          )
        );

        if (res.responseState) {
          const transformedPlayers = res?.data?.teamPlayers?.map((player) => ({
            id: Number(player.playerID),
            value: `${player.firstName} ${player.lastName}`,
          }));

          setUmpire2TeamPlayers(transformedPlayers);
        }
      } else {
        dispatch(setUmpire2(data));
        setSecondUmpire(data?.id);
        dispatch(setUmpire2TeamId(null));
        setUmpire2TeamPlayerId(undefined);
      }
    },
    [dispatch, searchBy, selectedFixtureDetails]
  );

  const getUmpiresHandler = async ({
    inputText,
    index,
    values,
    officiater,
  }: {
    inputText: string;
    index: number;
    values: FormValues;
    officiater?: string;
  }): Promise<IdValue[]> => {
    const response = await dispatch(
      getUmpiresForSeriesThunk({
        clubId: Number(selectedFixtureDetails?.clubId),
        searchString: inputText,
        searchType: officiater
          ? capitalize(officiater)
          : capitalize(searchBy?.value),
        seriesId: Number(selectedFixtureDetails?.seriesId),
      })
    );

    if (response?.payload?.responseState) {
      const dataSet = Object.entries(response?.payload?.data).map(
        ([key, value]) => ({
          id: String(key),
          value: value as string,
        })
      );

      formInstance?.setFieldValue(`umpires.${index}.umpireOptions`, dataSet);

      setValues((prev) => {
        let previousValues = { ...prev };
        if (previousValues?.umpires?.[index]) {
          previousValues.umpires[index].umpireOptions = dataSet;
        }
        return previousValues;
      });

      return dataSet;
      // setUmpiresList(dataSet);
    }
  };

  const getTeamPlayersHandler = async (teamId: number, index: number) => {
    // setIsSubmitting(true);
    const response = await unwrapResult(
      await dispatch(
        getTeamPlayersThunk({
          clubId: Number(selectedFixtureDetails?.clubId),
          teamId: teamId,
        })
      )
    );

    const dataSet = response?.data?.teamPlayers?.map((item) => ({
      id: String(item?.playerID),
      value: `${item?.firstName} ${item?.lastName}`,
    }));

    formInstance?.setFieldValue(`umpires.${index}.teamPlayerOptions`, dataSet);

    setValues((prev) => {
      let previousValues = { ...prev };
      if (previousValues?.umpires?.[index]) {
        previousValues.umpires[index].teamPlayerOptions = dataSet;
      }
      return previousValues;
    });

    return dataSet;
  };

  // useEffect(() => {
  //   if (umpireOne) setFirstUmpire(umpireOne?.value);
  //   if (umpireTwo) setSecondUmpire(umpireTwo?.value);
  // }, [umpireOne, umpireTwo]);

  useEffect(() => {
    if (umpire1Name) setFirstUmpire(umpire1Name);
    if (umpire2Name) setSecondUmpire(umpire2Name);
  }, [umpire1Name, umpire2Name]);

  // const player1 = umpire1TeamPlayers?.find(
  //   (item) => item?.id === umpire1TeamPlayerId
  // );
  // const player2 = umpire2TeamPlayers?.find(
  //   (item) => item?.id === umpire2TeamPlayerId
  // );

  const initialValuesHandler = async () => {
    setLoading(true);

    let data = { umpires: getUmpires(matchDetails) };

    await Promise.all(
      data?.umpires?.map(async (item, index) => {
        let umpires: IdValue[] = [];
        if (item?.entityType === "team") {
          umpires = await getUmpiresHandler({
            inputText: item?.entityText,
            index,
            values: data,
            officiater: "team",
          });

          dispatch(
            setUmpire1TeamId({
              id: matchDetails?.umpire1TeamId,
              value: matchDetails?.umpire1TeamName,
            })
          );
          dispatch(
            setUmpire2TeamId({
              id: matchDetails?.umpire2TeamId,
              value: matchDetails?.umpire2TeamName,
            })
          );

          if (data?.umpires?.[index]) {
            data.umpires[index].umpireOptions = umpires ?? [];
          }

          const reponse = await getTeamPlayersHandler(item?.teamId, index);

          if (data?.umpires?.[index]) {
            data.umpires[index].teamPlayerOptions = reponse;
          }

          if (index === 0) {
            dispatch(
              setUmpire1TeamId({
                id: matchDetails?.umpire1TeamId,
                value: matchDetails?.umpire1TeamName,
              })
            );

            const teamPlayerDetails = reponse?.find(
              (item) =>
                Number(item?.id) === Number(data.umpires?.[0]?.teamPlayerId)
            );

            dispatch(setUmpire1(teamPlayerDetails));
          } else {
            dispatch(
              setUmpire2TeamId({
                id: matchDetails?.umpire2TeamId,
                value: matchDetails?.umpire2TeamName,
              })
            );

            const teamPlayerDetails = reponse?.find(
              (item) =>
                Number(item?.id) === Number(data.umpires?.[1]?.teamPlayerId)
            );

            dispatch(setUmpire2(teamPlayerDetails));
          }
        } else {
          let umpires: IdValue[] = [];
          umpires = await getUmpiresHandler({
            inputText: item?.entityText,
            index,
            values: data,
            officiater: "umpire",
          });

          if ((umpires?.length ?? 0) === 0) {
            umpires = await getUmpiresHandler({
              inputText: item?.entityText,
              index,
              values: data,
              officiater: "player",
            });
          }

          if (data?.umpires?.[index]) {
            data.umpires[index].umpireOptions = umpires ?? ([] as IdValue[]);
            data.umpires[index].entityType = "player";
          }
        }
      })
    );

    setInitialValues(data);

    setLoading(false);
  };

  useEffect(() => {
    !!matchDetails && initialValuesHandler();
  }, [matchDetails]);

  return (
    <View
      p={13}
      borderWidth={1}
      borderRadius={15}
      bg={newDesignColors.white}
      borderColor={newDesignColors.borderColor}
    >
      <HStack alignItems="center" justifyContent="space-between">
        <Text variant="cardText">{t("SEARCH_UMPIRE_BY")}</Text>
        <RadioButtonGroup
          data={data}
          selected={searchBy}
          onSelect={(item) => {
            setSearchBy(item);
            dispatch(setSearchByInRedux(item?.value));
            if (item?.id !== 3) {
              setUmpire1TeamPlayerId(undefined);
              setUmpire2TeamPlayerId(undefined);
            }
          }}
        />
      </HStack>
      {/* <View flex={1} zIndex={9999}>
          <AutoCompleteEditableField
            label={UMPIRE1}
            value={firstUmpire}
            onChange={onChangeUmpireOne}
            searchType={searchBy?.value}
            onChangeText={setFirstUmpire}
            autoCompleteValue={umpireOne?.value}
          />

          {(umpire1TeamId || umpire1TeamPlayerId) &&
            searchBy.value === TEAM && (
              <Pressable
                px={13}
                py={10}
                borderWidth={1}
                borderRadius={15}
                borderColor={newDesignColors.borderColor}
                onPress={() => {
                  setISUmpire1ModalOpen(true);
                }}
              >
                <Text>{player1?.value ?? "Select Player 1"}</Text>
              </Pressable>
            )}
        </View>

        <AutoCompleteEditableField
          label={UMPIRE2}
          value={secondUmpire}
          onChange={onChangeUmpireTwo}
          searchType={searchBy?.value}
          onChangeText={setSecondUmpire}
          autoCompleteValue={umpireTwo?.value}
        />

        {(umpire2TeamId || umpire2TeamPlayerId) && searchBy.value === TEAM && (
          <Pressable
            px={13}
            py={10}
            borderWidth={1}
            borderRadius={15}
            borderColor={newDesignColors.borderColor}
            onPress={() => {
              setISUmpire2ModalOpen(true);
            }}
          >
            <Text>{player2?.value ?? "Select Player 2"}</Text>
          </Pressable>
        )} */}

      <ConditionalRender
        condition={loading}
        ifTrue={<LoaderComponent />}
        ifFalse={
          <FormComponent
            formConfig={[
              {
                type: "fieldArray",
                identifier: "umpires",
                formArrayProps: {
                  showAddButton: false,
                },
                fields: values?.umpires?.map((item, index) =>
                  [
                    {
                      type: "autoCompleteDropdown",
                      label: `Umpire ${index + 1}`,
                      identifier: `umpires.${index}.entityId`,
                      // item?.teamId !== ""
                      //   ? `umpires.${index}.teamId`
                      //   : `umpires.${index}.entityId`,
                      prefix: (
                        <Image
                          source={require("../../../assets/icons/search-normal.png")}
                          h={15}
                          w={15}
                          alt=""
                        />
                      ),
                      required: false,
                      onChange: (text: string) => {
                        getUmpiresHandler({
                          inputText: text,
                          index,
                          values,
                        });
                      },
                      options: item?.umpireOptions ?? [],
                      onSelect: (value: string) => {
                        formInstance?.setFieldValue(
                          `umpires.${index}.teamId`,
                          searchBy?.value === TEAM ? value : ""
                        );
                        // formInstance?.validateForm();
                        formInstance?.setFieldValue(
                          `umpires.${index}.entityType`,
                          searchBy?.value
                        );

                        const umpire = values?.umpires?.[
                          index
                        ]?.umpireOptions?.find((item) => item?.id === value);

                        onChangeUmpire(index === 0 ? "1" : "2", umpire);

                        setValues((prev) => {
                          let previousValues = { ...prev };
                          previousValues.umpires[index].entityType =
                            searchBy?.value;
                          previousValues.umpires[index].teamId =
                            searchBy?.value === TEAM ? value : "";

                          return previousValues;
                        });

                        searchBy?.value === TEAM &&
                          getTeamPlayersHandler(value, index);
                      },
                      initialValue: item?.entityText,
                    },

                    values?.umpires?.[index]?.teamId &&
                      index < 2 && {
                        type: values?.umpires?.[index]?.teamId
                          ? "selectModal"
                          : "empty",
                        label: `Select Player ${index + 1}`,
                        options: item?.teamPlayerOptions ?? [],
                        identifier: `umpires.${index}.teamPlayerId`,
                        required: false,
                        onChange: (value) => {
                          formInstance?.setFieldValue(
                            `umpires.${index}.teamPlayerId`,
                            value
                          );

                          if (index === 0) {
                            dispatch(setUmpire1({ id: value }));
                          } else {
                            dispatch(setUmpire2({ id: value }));
                          }
                        },
                      },
                  ].filter(Boolean)
                ),
              },
            ]}
            hideSubmitButton={true}
            initialValues={initialValues}
            onValuesChange={setValues}
            getFormRef={setFormInstance}
            scrollViewContainerStyle={{
              paddingHorizontal: 0,
              paddingBottom: 0,
            }}
          />
        }
      />

      {isUmpire1ModalOpen && (
        <SelectModalComponent
          showModal={isUmpire1ModalOpen}
          headerTitle={"Select Player"}
          onClose={() => {
            setISUmpire1ModalOpen(false);
          }}
          onClickCancel={() => {
            setISUmpire1ModalOpen(false);
          }}
          onClickOk={(data) => {
            // dispatch(setUmpire1(data));
            setUmpire1TeamPlayerId(data?.id);
          }}
          data={umpire1TeamPlayers}
          value={umpire1TeamPlayers?.find(
            (item) => item?.id === umpire1TeamPlayerId
          )}
          contentStyle={{ maxHeight: "40%", width: "70%" }}
        />
      )}

      {isUmpire2ModalOpen && (
        <SelectModalComponent
          showModal={isUmpire2ModalOpen}
          headerTitle={"Select Player"}
          onClose={() => {
            setISUmpire2ModalOpen(false);
          }}
          onClickCancel={() => {
            setISUmpire2ModalOpen(false);
          }}
          onClickOk={(data) => {
            // dispatch(setUmpire2(data));
            setUmpire2TeamPlayerId(data?.id);
          }}
          data={umpire2TeamPlayers}
          value={umpire2TeamPlayers?.find(
            (item) => item?.id === umpire2TeamPlayerId
          )}
          contentStyle={{ maxHeight: "40%", width: "70%" }}
        />
      )}
    </View>
  );
};
