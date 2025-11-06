import { useToast, VStack } from "@gluestack-ui/themed";
import { unwrapResult } from "@reduxjs/toolkit";
import React, { useEffect, useState } from "react";
import { useSelector } from "react-redux";
import * as Yup from "yup";
import { getMatchHeadersInfoThunk } from "../../api/thunks/scoreCardsThunk";
import { saveLiveMatchInfoThunk } from "../../api/thunks/TossThunk";
import { getMatchSummaryDetails } from "../../api/thunks/updateMatchSummaryThunk";
import { ConditionalRender } from "../../components/ConditionalRender";
import { FormComponent } from "../../components/FormComponent";
import LoaderComponent from "../../components/LoaderComponent";
import { ShowToast } from "../../components/ShowToast";
import { MatchInfoHeaders } from "../../interfaces/ScoreCardInterface";
import { IdValue } from "../../interfaces/ScoringInterface";
import { getSelectedLeague, getSelectedMatch } from "../../store/selector";
import { dispatch } from "../../store/store";
import { customEvent } from "../../utils/analytics/analytics";
import { initLiveScoringSummary } from "../../utils/analytics/analyticsEvents";
import { getNumbersStartWith } from "../../utils/commentUtils";
import { encrypt } from "../../utils/common";
import {
  abandonedTypesData,
  convertOversToBalls,
  getWinnersData,
  transformMatchData,
} from "./UpdateMatchSummaryScreen.helpers";
import {
  BattingAndBowlingTeamsProps,
  InningsConfigProps,
  SummaryDetaillsProps,
  SummaryFormValues,
  UpdateMatchSummaryScreenProps,
} from "./UpdateMatchSummaryScreen.interface";
import { glDispatch, glUnwrapResult } from "../../utils/perf-improvement/gl-redux/gl-redux";

export const UpdateMatchSummaryScreen = ({
  navigation,
  route,
}: UpdateMatchSummaryScreenProps<"UpdateMatchSummaryScreen">) => {
  const { matchId, fixtureId, type = "", onSuccess } = route?.params ?? {};

  const toast = useToast();

  const selectedLeague = useSelector(getSelectedLeague);
  // const matchInfoHeaders = useSelector(getMatchInfoHeaders);
  const selectedMatch = useSelector(getSelectedMatch);

  const encryptedLeagueId = encrypt(String(selectedLeague?.clubId ?? ""));
  const encryptedMatchId = encrypt(String(matchId) ?? "");
  const encryptedFixtureId = encrypt(String(fixtureId));

  const [teamsData, setTeamsData] = useState<IdValue[]>();
  const [values, setValues] = useState<SummaryFormValues>();
  const [initialValues, setInitialValues] = useState<SummaryFormValues>();
  const [loading, setLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [battingAndBowlingTeams, setBattingAndBowlingTeams] =
    useState<BattingAndBowlingTeamsProps>({ battingTeam: "", bowlingTeam: "" });
  const [matchData, setMatchData] = useState<SummaryDetaillsProps>();
  const [isButtonDisabled, setIsButtonDisabled] = useState(false);

  const getMatchSummaryDetailsHandler = async () => {
    const [response, response1] = await Promise.all([
      unwrapResult(
        await dispatch(
          getMatchSummaryDetails({
            clubId: String(selectedLeague?.clubId ?? ""),
            matchId: String(matchId ?? ""),
            fixtureId: String(fixtureId),
          })
        )
      ),
      unwrapResult(
        await dispatch(
          getMatchHeadersInfoThunk({
            clubId: Number(selectedMatch?.clubId),
            matchId: Number(selectedMatch?.matchId),
          })
        )
      ),
    ]);

    const matchInfoHeaders: MatchInfoHeaders = response1?.data;

    const data: SummaryDetaillsProps = response?.data;

    setMatchData(data);

    setInitialValues({
      ...transformMatchData(response?.data),
      isDls: matchInfoHeaders?.isDls,
      t2RevisedTarget: matchInfoHeaders?.t2Target
        ? String(matchInfoHeaders?.t2Target)
        : "",
      t2RevisedBalls: matchInfoHeaders?.t2RevisedOvers
        ? String(matchInfoHeaders?.t2RevisedOvers)
        : "",
    });

    setTeamsData([
      { id: data?.t1Id, value: data?.t1Name },
      { id: data?.t2Id, value: data?.t2Name },
    ]);

    setBattingAndBowlingTeams((prev) => {
      let previousValues = { ...prev };
      const flag = data?.battingFirst === data?.t1Id;
      previousValues.battingTeam = flag ? data?.t1Name : "";
      previousValues.bowlingTeam = flag ? data?.t2Name : "";

      return previousValues;
    });

    setLoading(false);
  };

  const updateMatchSummaryHandler = async (values: SummaryFormValues) => {
    setIsSubmitting(true);

    let response;

    // if (type === "scoring") {
    const body = {
      abandoneType: !!values.abandoneType ? values.abandoneType : "",
      battingFirst:
        values.battingFirst && values.battingFirst !== ""
          ? values.battingFirst
          : 0,
      comment: !!values?.summary ? values?.summary : "",
      isAbandoned: values.isAbandoned ? 1 : 0,
      isComplete: values.isComplete ? 1 : 0,
      isMatchSummary: true,
      live_streaming_link: values?.live_streaming_link,
      matchDocLinks: values?.matchDocLinks,
      overs: values.overs ? Number(values.overs) : 0,
      t1_1balls: values.t1_1balls
        ? convertOversToBalls(String(values.t1_1balls))
        : 0,
      t1_1total: values.t1_1total ? Number(values.t1_1total) : 0,
      t1_1wickets: values.t1_1wickets ? Number(values.t1_1wickets) : 0,
      t1_2balls: values.t1_2balls
        ? convertOversToBalls(String(values.t1_2balls))
        : 0,
      t1_2total: values.t1_2total ? Number(values.t1_2total) : 0,
      t1_2wickets: values.t1_2wickets ? Number(values.t1_2wickets) : 0,
      t2_1balls: values.t2_1balls
        ? convertOversToBalls(String(values.t2_1balls))
        : 0,
      t2_1total: values.t2_1total ? Number(values.t2_1total) : 0,
      t2_1wickets: values.t2_1wickets ? Number(values.t2_1wickets) : 0,
      t2_2balls: values.t2_2balls
        ? convertOversToBalls(String(values.t2_2balls))
        : 0,
      t2_2total: values.t2_2total ? Number(values.t2_2total) : 0,
      t2_2wickets: values.t2_2wickets ? Number(values.t2_2wickets) : 0,
      tossWon: values.tossWon && values.tossWon !== "" ? values.tossWon : 0,
      winner: values.winner && values.winner !== "" ? values.winner : 0,
      clubId: selectedLeague?.clubId as number,
      fixtureId,
      matchID: matchId,
    };

    // if (values?.isDls) {
    //   body.DL = {
    //     isDls: values.isDls ? 1 : 0,
    //     t2RevisedTarget: values.isDls ? Number(values.t2RevisedTarget) : 0,
    //     t2RevisedBalls: values.isDls ? Number(values.t2RevisedBalls) : 0,
    //   };
    // }

    response = await glUnwrapResult(
      await glDispatch(
        saveLiveMatchInfoThunk({
          clubId: selectedLeague?.clubId as number,
          matchId,
          fixtureId,
          data: body,
        })
      )
    );

    if (response?.responseState) {
      response = { message: { text: "Match summary updated successfully" } };
    } else {
      response = { message: { text: "Failed to update match summary" } };
    }
    // }
    //  else {
    //   response = await unwrapResult(
    //     await dispatch(
    //       updateMatchSummaryThunk({
    //         data: converToPayload(values),
    //         leagueId: encryptedLeagueId,
    //         fixtureId: encryptedFixtureId,
    //       })
    //     )
    //   );
    // }

    if (response?.error) {
      setIsButtonDisabled(false);
      ShowToast({ title: response?.message?.text, toast, variant: "Error" });
    } else {
      ShowToast({
        title: response?.message?.text,
        toast,
        variant: "Success",
      });

      if (onSuccess) onSuccess?.(values.isComplete ? 1 : 0);
      else navigation.goBack();
    }
    setIsSubmitting(false);
  };

  const getInningsConfig = ({ team, innings }: InningsConfigProps) => {
    return [
      {
        type: "textInput",
        identifier: `t${team}_${innings}total`,
        label: "Runs",
        required: false,
        fieldProps: { keyboardType: "decimal-pad" },
      },
      {
        type: "textInput",
        identifier: `t${team}_${innings}wickets`,
        label: "Wickets",
        required: false,
        fieldProps: { keyboardType: "decimal-pad" },
      },
      {
        type: "textInput",
        identifier: `t${team}_${innings}balls`,
        label: "Overs",
        required: false,
        fieldProps: { keyboardType: "decimal-pad" },
      },
    ];
  };

  useEffect(() => {
    customEvent({
      event: "init_live_scoring_summary",
      payload: {
        ...initLiveScoringSummary,
      },
    });
    getMatchSummaryDetailsHandler();
  }, []);

  const validationSchema = Yup.object().shape({
    tossWon: Yup.string().optional(),
    battingFirst: Yup.string().optional(),
    overs: Yup.string().optional(),
    live_streaming_link: Yup.string().optional(),
    t1_1balls: Yup.string().optional(),
    t1_1total: Yup.string().optional(),
    t1_1wickets: Yup.string().optional(),
    t1_2balls: Yup.string().optional(),
    t1_2total: Yup.string().optional(),
    t1_2wickets: Yup.string().optional(),
    t2_1balls: Yup.string().optional(),
    t2_1total: Yup.string().optional(),
    t2_1wickets: Yup.string().optional(),
    t2_2balls: Yup.string().optional(),
    t2_2total: Yup.string().optional(),
    t2_2wickets: Yup.string().optional(),
    isAbandoned: Yup.boolean().optional(),
    abandoneType: Yup.string().optional(),
    winner: Yup.string().optional(),
    isDls: Yup.boolean().optional(),
    t2RevisedTarget: Yup.string().optional(),
    t2RevisedBalls: Yup.string().optional(),
    summary: Yup.string().optional(),
    isComplete: Yup.boolean().optional(),
    matchDocLinks: Yup.array(Yup.string()).optional(),
  });

  return (
    <ConditionalRender
      condition={loading}
      ifTrue={<LoaderComponent />}
      ifFalse={
        <VStack flex={1}>
          {isSubmitting && <LoaderComponent isFullScreen={true} />}
          <FormComponent<SummaryFormValues>
            initialValues={initialValues}
            formConfig={[
              {
                type: "radio",
                identifier: "tossWon",
                label: "Who Won Toss:",
                options: teamsData,
                required: false,
              },
              {
                type: "radio",
                identifier: "battingFirst",
                label: "Batting First:",
                options: teamsData,
                required: false,
              },
              {
                type: "selectModal",
                identifier: "overs",
                label: "Max Overs",
                options: getNumbersStartWith({ startWith: 0, length: 100 }),
                required: false,
              },
              {
                type: "textInput",
                identifier: "live_streaming_link",
                label: "Live Streaming Link",
                required: false,
              },
              {
                renderType: "section",
                renderTypeTitle: `First Batting${
                  !!values?.battingFirst
                    ? ` - ${
                        teamsData?.find(
                          (item) => item?.id == values?.battingFirst
                        )?.value
                      }`
                    : ""
                }`,
                innerConfig:
                  matchData?.seriesType === "Test" ||
                  matchData?.seriesType === "2X"
                    ? [
                        {
                          renderType: "section",
                          renderTypeTitle: "Innings 1",
                          innerConfig: getInningsConfig({
                            team: "1",
                            innings: "1",
                          }),
                        },
                        {
                          renderType: "section",
                          renderTypeTitle: "Innings 2",
                          innerConfig: getInningsConfig({
                            team: "1",
                            innings: "2",
                          }),
                        },
                      ]
                    : getInningsConfig({
                        team: "1",
                        innings: "1",
                      }),
              },
              {
                renderType: "section",
                renderTypeTitle: `Second Batting${
                  !!values?.battingFirst
                    ? ` - ${
                        teamsData?.find(
                          (item) => item?.id !== values?.battingFirst
                        )?.value
                      }`
                    : ""
                }`,
                innerConfig:
                  matchData?.seriesType === "Test" ||
                  matchData?.seriesType === "2X"
                    ? [
                        {
                          renderType: "section",
                          renderTypeTitle: "Innings 1",
                          innerConfig: getInningsConfig({
                            team: "2",
                            innings: "1",
                          }),
                        },
                        {
                          renderType: "section",
                          renderTypeTitle: "Innings 2",
                          innerConfig: getInningsConfig({
                            team: "2",
                            innings: "2",
                          }),
                        },
                      ]
                    : getInningsConfig({
                        team: "2",
                        innings: "1",
                      }),
              },
              {
                type: "checkbox",
                identifier: "isAbandoned",
                title: "Is Match Abandoned Or Super Over",
                required: false,
              },
              {
                type: values?.isAbandoned ? "selectModal" : "empty",
                identifier: "abandoneType",
                label: "Abandone Type",
                options: abandonedTypesData,
                required: false,
              },

              {
                type: values?.isAbandoned ? "selectModal" : "empty",
                identifier: "winner",
                label: "Select Winner",
                options: getWinnersData(teamsData?.[0], teamsData?.[1]),
                required: false,
              },

              // {
              //   type: "checkbox",
              //   identifier: "isDls",
              //   title: "Is D/L Applied",
              //   required: false,
              // },
              // {
              //   type: values?.isDls ? "textInput" : "empty",
              //   identifier: "t2RevisedTarget",
              //   label: "Revised Target",
              //   required: false,
              //   fieldProps: { keyboardType: "decimal-pad" },
              // },
              // {
              //   type: values?.isDls ? "textInput" : "empty",
              //   identifier: "t2RevisedBalls",
              //   label: "Revised Overs",
              //   required: false,
              //   fieldProps: { keyboardType: "decimal-pad" },
              // },
              {
                type: "textarea",
                identifier: "summary",
                label: "Summary",
                required: false,
              },
              {
                type: "checkbox",
                identifier: "isComplete",
                title: "Match Completed ",
                required: false,
              },
              {
                type: "upload",
                identifier: "matchDocLinks",
                // entityType: "matchDoc",
                required: false,
                matchId,
              },
            ]}
            validationSchema={validationSchema}
            onValuesChange={setValues}
            onSubmit={updateMatchSummaryHandler}
            isButtonDisabled={isButtonDisabled}
            setIsButtonDisabled={setIsButtonDisabled}
          />
        </VStack>
      }
    />
  );
};
