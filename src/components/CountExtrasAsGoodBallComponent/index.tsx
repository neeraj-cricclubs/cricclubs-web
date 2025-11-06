import { HStack, Pressable, Text, View } from "@gluestack-ui/themed";
import React, { useCallback, useEffect, useRef, useState } from "react";
import { useSelector } from "react-redux";
import ArrowDropdown from "../../../assets/svgs/arrow_drop_down.svg";
import {
  CountExtraBallsType,
  ExtraBallsTypes,
  ModalRefProps,
} from "../../interfaces/commonInterfaces";
import {
  getActionsData,
  getSelectedFixtureDetails,
} from "../../store/selector";
import {
  ActionsData,
  setActionsData,
  setIgnoreExtrasGoodBallType,
} from "../../store/slices/actionsSlice";
import { dispatch } from "../../store/store";
import { newDesignColors } from "../../styles/colors";
import {
  ACTION_LOGS,
  addActionsBeforeBallSave,
} from "../../utils/actionsBeforeBallUtils";
import { getSelectedMatchActions } from "../../utils/common";
import { storeValueForKey } from "../../utils/LocalStorage";
import { ConditionalRender } from "../ConditionalRender";
import { IgnoreExtrasLastOvers } from "../IgnoreExtrasLastOvers";
import LoaderComponent from "../LoaderComponent";
import { Tabs } from "../Tabs";
import { SetActionsHandlerProps } from "./CountExtrasAsGoodBallComponent.interface";
import { glDispatch, useGlSelector } from "../../utils/perf-improvement/gl-redux/gl-redux";

export const CountExtrasAsGoodBallComponent = () => {
  const ignoreExtrasLastOversModalRef = useRef<ModalRefProps>(null);
  const actionsData = useGlSelector(getActionsData);
  const selectedFixtureDetails = useGlSelector(getSelectedFixtureDetails);
  const [selectedBallType, setSelectedBallType] =
    useState<ExtraBallsTypes>("Wide");
  const [loading, setLoading] = useState(false);
  const actionsDataRef = useRef<ActionsData>(actionsData);

  const lastOversForExtras = (type: ExtraBallsTypes, data: ActionsData) => {
    const ballType = type === "Wide" ? "Wides" : "NoBalls";

    return (
      <HStack
        alignItems="center"
        gap={20}
        justifyContent="space-between"
        flex={1}
      >
        <Text
          variant="mediumTextDotColor"
          flex={1}
        >{`Ignore ${type} As Good Balls for last`}</Text>
        <HStack alignItems="center" gap={5}>
          <Pressable
            alignItems="center"
            borderWidth={1}
            flexDirection="row"
            p={5}
            borderColor={newDesignColors.borderColor}
            borderRadius={8}
            onPress={() => {
              ignoreExtrasLastOversModalRef.current?.openModal();
              setSelectedBallType(type);
            }}
          >
            <Text variant="cardText1">
              {data?.[`ignore${ballType}LastOvers`]}
            </Text>
            <ArrowDropdown />
          </Pressable>
          <Text variant="cardText1">Overs</Text>
        </HStack>
      </HStack>
    );
  };

  const tabDataHandler = useCallback((actionsData: ActionsData) => {
    return [
      { title: "No", key: CountExtraBallsType.No, children: <></> },
      {
        title: "Yes,",
        subtitle: "Wides",
        key: CountExtraBallsType.Wide,
        children: lastOversForExtras("Wide", actionsData),
      },
      {
        title: "Yes,",
        subtitle: "No-balls",
        key: CountExtraBallsType.NoBall,
        children: lastOversForExtras("No-ball", actionsData),
      },
      {
        title: "Yes,",
        subtitle: "Both",
        key: CountExtraBallsType.Both,
        children: (
          <View gap={10}>
            {lastOversForExtras("Wide", actionsData)}
            {lastOversForExtras("No-ball", actionsData)}
          </View>
        ),
      },
    ];
  }, []);

  const setActionsHandler = ({ matchId, obj }: SetActionsHandlerProps) => {
    const previousActions = getSelectedMatchActions(matchId);
    storeValueForKey(
      `${matchId}Actions`,
      JSON.stringify({ ...previousActions, ...obj })
    );

    actionsDataRef.current = { ...previousActions, ...obj };
  };

  const onChangeTabHandler = useCallback(
    async (tab: any) => {
      addActionsBeforeBallSave(ACTION_LOGS.CLICKED_EXTRAS_TYPE(tab));

      setLoading(true);
      glDispatch(setIgnoreExtrasGoodBallType(tab));
      const obj = {
        ignoreNoBallsLastOvers: undefined,
        ignoreWidesLastOvers: undefined,
        ignoreExtrasGoodBallType: tab,
      };
      const matchId = selectedFixtureDetails?.matchId;

      if (tab === CountExtraBallsType.No) {
        setActionsHandler({
          matchId,
          obj: { wideAsGoodBall: false, noBallAsGoodBall: false, ...obj },
        });
      } else if (tab === CountExtraBallsType.NoBall) {
        setActionsHandler({
          matchId,
          obj: { wideAsGoodBall: false, noBallAsGoodBall: true, ...obj },
        });
      } else if (tab === CountExtraBallsType.Wide) {
        setActionsHandler({
          matchId,
          obj: { wideAsGoodBall: true, noBallAsGoodBall: false, ...obj },
        });
      } else if (tab === CountExtraBallsType.Both) {
        setActionsHandler({
          matchId,
          obj: { wideAsGoodBall: true, noBallAsGoodBall: true, ...obj },
        });
      }
      setTimeout(() => {
        setLoading(false);
      }, 300);
    },
    [selectedFixtureDetails]
  );

  useEffect(() => {
    if (!loading && actionsDataRef.current) {
      glDispatch(setActionsData(actionsDataRef.current));
    }
  }, [loading]);

  return (
    <View mt={20}>
      <ConditionalRender
        condition={
          tabDataHandler(actionsDataRef.current)?.length > 0 && !loading
        }
        ifTrue={
          <Tabs
            data={tabDataHandler(actionsDataRef.current)}
            onChangeTab={onChangeTabHandler}
            defaultTab={actionsData?.ignoreExtrasGoodBallType}
          />
        }
        ifFalse={<LoaderComponent />}
      />

      <IgnoreExtrasLastOvers
        ref={ignoreExtrasLastOversModalRef}
        type={selectedBallType}
      />
    </View>
  );
};
