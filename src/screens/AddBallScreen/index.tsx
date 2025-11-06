import { HStack, Text, VStack } from "@gluestack-ui/themed";
import { NavigationProp, useNavigation } from "@react-navigation/native";
import React, { useCallback, useMemo, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { CancelButton } from "../../components/CancelButton";
import { ConditionalRender } from "../../components/ConditionalRender";
import { EditBallHandlerComponent } from "../../components/EditBallHandlerComponent";
import { InfoCardDropdown } from "../../components/InfoCardDropdown";
import LoaderComponent from "../../components/LoaderComponent";
import ModalComponent from "../../components/ModalComponent";
import { SelectModalComponent } from "../../components/SelectModalComponent";
import { SubmitButton } from "../../components/SubmitButton";
import { CricketController } from "../../controllers/CricketController";
import { EditBallController } from "../../controllers/EditBallController";
import { BallObject, IdValue } from "../../interfaces/ScoringInterface";
import { AppStackParamList } from "../../routes/AppStack";
import {
  getActionsBeforeBall,
  getCurrentMatchBalls,
  getLiveMatchDetails,
} from "../../store/selector";
import { setShowBowlerRunup } from "../../store/slices/actionsSlice";
import {
  BallsData,
  setBallsData,
} from "../../store/slices/continueScoringSlice";
import { newDesignColors } from "../../styles/colors";
import { ACTION_LOGS } from "../../utils/actionsBeforeBallUtils";
import { getNumbersData } from "../../utils/commentUtils";
import { inningsKeyObj } from "../../utils/constants";
import { AddBallScreenProps } from "./AddBallsScreen.interfaces";
import { glDispatch, useGlSelector } from "../../utils/perf-improvement/gl-redux/gl-redux";

const balltypes = [
  "Auto Comment Ball",
  "Bowler Run-up Start",
  "Bowler Run-up Stop",
  "No Count Ball",
];

export const AddBallScreen = ({
  route,
}: AddBallScreenProps<"AddBallsScreen">) => {
  const { t } = useTranslation();

  const editBallController = new EditBallController();
  const cricketController = new CricketController();

  const navigation = useNavigation<NavigationProp<AppStackParamList>>();

  const { innings, over } = route?.params ?? {};
  const [selectedBallData, setSelectedBallBallData] = useState<BallObject>();
  const [openFillMandatoryFieldsPopup, setOpenFillMandatoryFieldsPopup] =
    useState(false);
  const [showBallExistsPopup, setShowBallExistsPopup] = useState(false);
  const [showErrorModal, setShowErrorModal] = useState(false);
  const [loading, setLoading] = useState(false);

  const matchData = useGlSelector(getLiveMatchDetails);
  const ballsData = useGlSelector(getCurrentMatchBalls);
  const actionsBeforeBall = useGlSelector(getActionsBeforeBall);

  const [openBallsModal, setOpenBallsModal] = useState(false);

  const ballNumber = useRef<Number>(1);

  const ballsModalCloseHandler = useCallback(() => {
    setOpenBallsModal(false);
  }, []);

  const onChangeBallNumberConfirmHandler = useCallback(
    (value: IdValue) => {
      ballNumber.current = Number(value?.value);
      setOpenBallsModal(false);
    },
    [ballNumber.current]
  );

  const lastBall = useMemo(
    () =>
      editBallController.getLastBall({
        ballsData:
          ballsData?.[inningsKeyObj?.[innings as number] as keyof BallsData],
      }),
    [ballsData]
  );

  const selectedInning = useMemo(
    () => ({
      id: innings?.toString() ?? "",
      value: innings?.toString() ?? "",
    }),
    [innings]
  );

  const selectedOver = useMemo(
    () => ({
      id: over?.toString() ?? "",
      value: over?.toString() ?? "",
    }),
    [over]
  );

  const createNewBallHandler = async () => {
    if (selectedBallData) { 
      setLoading(true);
      const { ballType, batsman, bowler, runs, runner } = selectedBallData;

      const ball = editBallController.getNewBallObject({
        ballType,
        batsman,
        bowler,
        runs: Number(
          Number(cricketController.getRunsWithWideOrNoBall(ballType) ?? 0) +
            Number(runs ?? 0)
        ),
        runner,
        isFour: Number(runs ?? 0) === 4,
        isSix: Number(runs ?? 0) === 6,
        over: Number((over ?? 1) - 1),
        ball: Number(ballNumber.current),
        inningsNumber: innings,
        isEditBall: true,
        isNewBall: true,
        calculateBeforeApiCall: false,
        ballRequestFrom: "AddNewBallFromEdit",
      });

      await cricketController.createBall(ball);
      glDispatch(setShowBowlerRunup(true));
      setLoading(false);
      setShowBallExistsPopup(false);
      navigation.navigate("ScoringScreen");
    }
  };

  const editBallHandler = async () => {
    if (selectedBallData) {
      setLoading(true);

      const inningsKey = `inning${innings}Balls` as keyof BallsData;

      const inningBalls = ballsData?.[inningsKey];

      let deletedBallIds: number[];

      const ballObject = inningBalls?.find(
        (item) =>
          Number(item?.over ?? 0) === Number((over ?? 0) - 1) &&
          Number(item?.ball ?? 0) === Number(ballNumber.current) &&
          !balltypes?.includes(item?.ballType)
      );

      const lastBallObject = inningBalls?.[(inningBalls?.length ?? 0) - 1];

      if (
        ["Bowler Run-up Start", "Bowler Run-up Stop"]?.includes(
          lastBallObject?.ballType
        ) &&
        selectedBallData?.ballType !== "Good Ball" &&
        (lastBallObject?.ball ?? 0) - (ballNumber?.current ?? 0) === 1 &&
        (lastBallObject?.over ?? 0) === (over ?? 0) - 1
      ) {
        const bowlerRunupBalls = inningBalls?.filter(
          (item) =>
            item?.ball === lastBallObject?.ball &&
            item?.over === lastBallObject?.over
        );

        const clientIds = bowlerRunupBalls?.map((item) => item?.clientId);
        cricketController.deleteBall(undefined, undefined, clientIds);
        deletedBallIds = clientIds;
      }

      const data = { ...(ballObject ?? {}), ...selectedBallData };

      data.ballRequestFrom = "AddNewBallFromEdit";
      data.isSaved = false;

      const { ballType, batsman, bowler, runs, runner } = selectedBallData;

      data.ballType = ballType;
      data.batsman = batsman;
      data.runs = Number(
        Number(cricketController.getRunsWithWideOrNoBall(ballType) ?? 0) +
          Number(runs ?? 0)
      );
      data.bowler = bowler;
      data.runner = runner;
      data.isFour = Number(runs ?? 0) === 4;
      data.isSix = Number(runs ?? 0) === 6;
      data.over = Number((over ?? 1) - 1);
      data.ball = Number(ballNumber.current);

      let clonedBallsData = { ...(ballsData ?? {}) };

      if (deletedBallIds) {
        glDispatch(setShowBowlerRunup(true));
        clonedBallsData = {
          ...(clonedBallsData ?? {}),
          [inningsKey]: clonedBallsData?.[inningsKey]?.filter(
            (item) => !deletedBallIds?.includes(item?.clientId)
          ),
        };
      }

      const updatedBalls = clonedBallsData?.[inningsKey].map((ball) =>
        ball.clientId == data?.clientId
          ? { ...data, ballType: data.ballType || "" }
          : ball
      );

      glDispatch(
        setBallsData({
          ...ballsData,
          [inningsKey]: [...updatedBalls],
        })
      );

      await cricketController.saveBallsInSever([
        {
          ...data,
          actionsBeforeBall: [
            ...(actionsBeforeBall ?? []),
            ACTION_LOGS.EDIT_ADD_BALL_SAVE(data),
          ],
        } as BallObject,
      ]);

      cricketController.calculateCurrentInningsData();

      setLoading(false);
      setShowBallExistsPopup(false);
      navigation.navigate("ScoringScreen");
    }
  };

  const createBallHandler = async () => {
    if (!selectedBallData?.runs) {
      setShowErrorModal(true);
    } else {
      if (selectedBallData) {
        const { ballType, batsman, bowler, runs, runner } = selectedBallData;
        if (ballType !== "" && batsman && bowler && runs !== "" && runner) {
          const isBallExists = editBallController.getIsBallExist({
            ballsData:
              ballsData?.[
                inningsKeyObj?.[innings as number] as keyof BallsData
              ],
            overNumber: Number(over),
            ballNumber: Number(ballNumber.current),
          });

          if (isBallExists) {
            if (showBallExistsPopup) {
              setLoading(true);
              editBallHandler();
            } else {
              setShowBallExistsPopup(true);
            }
          } else {
            await createNewBallHandler();
          }
        } else {
          setOpenFillMandatoryFieldsPopup(true);
        }
      }
    }
  };

  const fillMandatoryFieldsPopupCloseHandler = useCallback(() => {
    setOpenFillMandatoryFieldsPopup(false);
  }, []);

  const ballExistsPopupCloseHandler = useCallback(() => {
    setShowBallExistsPopup(false);
  }, []);

  return (
    <ConditionalRender
      condition={loading}
      ifTrue={<LoaderComponent />}
      ifFalse={
        <VStack px={13} py={10}>
          <InfoCardDropdown
            title={t("BALL_NUMBER")}
            value={String(ballNumber.current)}
            onPress={() => setOpenBallsModal(true)}
          />

          <VStack
            justifyContent="space-between"
            bg={newDesignColors.paleGreen}
            py={5}
            px={6}
            borderRadius={6}
            mt={12}
          >
            <Text variant="mediumText10Black">{`Ball Type : ${selectedBallData?.ballType}`}</Text>
            <Text variant="mediumText10Black">{`Runs : ${
              selectedBallData?.runs ?? 0
            }`}</Text>
          </VStack>

          <EditBallHandlerComponent
            showOutMethod={false}
            selectedInnings={selectedInning}
            selectedOver={selectedOver}
            defaultBallData={lastBall}
            getBallData={setSelectedBallBallData}
          />

          <HStack gap={10} justifyContent="flex-end" mt={12}>
            <CancelButton onPress={() => navigation.goBack()} />
            <SubmitButton onPress={createBallHandler} />
          </HStack>

          {showErrorModal && (
            <ModalComponent
              showModal={showErrorModal}
              onClose={() => {
                setShowErrorModal(false);
              }}
              onClickCancel={() => {
                setShowErrorModal(false);
              }}
              onClickOk={async () => {
                setShowErrorModal(false);
              }}
              rightButtonTitle={t("OK")}
              headerTitle={"Warning!"}
              contentStyle={{ width: "70%" }}
            >
              <Text variant="mediumText15DotColor">Runs are mandatory</Text>
            </ModalComponent>
          )}

          {openBallsModal && (
            <SelectModalComponent
              data={
                matchData?.seriesType === "100b"
                  ? getNumbersData(5)
                  : getNumbersData(6)
              }
              showModal={openBallsModal}
              onClickCancel={ballsModalCloseHandler}
              headerTitle={t("BALL_NUMBER")}
              onClickOk={onChangeBallNumberConfirmHandler}
              value={{
                id: String(ballNumber.current),
                value: String(ballNumber.current),
              }}
              onClose={ballsModalCloseHandler}
              showFooterDivider={true}
              contentStyle={{ width: "70%" }}
            />
          )}

          {openFillMandatoryFieldsPopup && (
            <ModalComponent
              showModal={openFillMandatoryFieldsPopup}
              headerTitle={"Fill mandatory fields"}
              rightButtonTitle="Ok"
              disableCancelButton={true}
              onClickOk={fillMandatoryFieldsPopupCloseHandler}
              onClickCancel={fillMandatoryFieldsPopupCloseHandler}
            >
              <Text variant="textSmallGray">
                Please fill all mandatory fields
              </Text>
            </ModalComponent>
          )}

          {showBallExistsPopup && (
            <ModalComponent
              showModal={showBallExistsPopup}
              headerTitle={"Ball Exists"}
              rightButtonTitle="Ok"
              onClickOk={createBallHandler}
              onClickCancel={ballExistsPopupCloseHandler}
            >
              <Text variant="textSmallGray">
                The selected ball already exists, edit the existing ball or
                delete the existing ball and add new ball again
              </Text>
            </ModalComponent>
          )}
        </VStack>
      }
    />
  );
};
