import {HStack, Text, View, VStack} from '@gluestack-ui/themed';
import React from 'react';
import {useSelector} from 'react-redux';
import {CricketController} from '../controllers/CricketController';
import {MatchData} from '../interfaces/ScoringInterface';
import {getBattingTeamName} from '../store/selector';
import {ActionsData} from '../store/slices/actionsSlice';
import {
  AllInningsDetails,
  BallsData,
} from '../store/slices/continueScoringSlice';
import {ReducerState} from '../store/store';
import {colors} from '../styles/colors';
import {getMatchDataOvers, getOverNumber} from '../utils/cricketUtils';

interface InningsOverViewProps {
  matchData: MatchData;
  ballsData: BallsData;
  actionsData: ActionsData;
  isSuperOverClicked: boolean;
  currentInningsNumber: number;
  allInningsData: AllInningsDetails;
}

const InningsOverView = ({
  matchData,
  ballsData,
  actionsData,
  allInningsData,
  isSuperOverClicked,
  currentInningsNumber,
}: InningsOverViewProps) => {
  const cricketController = new CricketController();

  const ballsPerOver = useSelector(
    (state: ReducerState) => state?.actions?.actionsData?.ballsPerOver,
  );

  const showInning3underTeam = useSelector(
    (state: ReducerState) => state.continueScoring.showInnings3Under,
  );
  const showInning4underTeam = useSelector(
    (state: ReducerState) => state.continueScoring.showInnings4Under,
  );
  const battingTeamName = useSelector(getBattingTeamName);
  const bowlingTeamName = useSelector(
    (state: ReducerState) => state.continueScoring.bowlingTeamName,
  );
  const isContinueFirstInnings = useSelector(
    (state: ReducerState) => state.continueScoring.isContinueFirstInnings,
  );

  return (
    <HStack
      px={20}
      borderTopWidth={0.5}
      borderColor={colors.borderColor1}
      bg={colors.white}>
      <VStack
        flex={1}
        py={6}
        borderRightWidth={0.5}
        alignItems={'flex-start'}
        borderColor={colors.borderColor1}>
        <View px={6} py={4} borderRadius={6} bg={colors.primaryColor4}>
          {/* {isSuperOverClicked ? (
            <Text variant="textMediumSemiBoldWhite">
              {match.teamKey == 'teamOneName'
                ? battingTeamName
                : bowlingTeamName}
            </Text>
          ) : ( */}
          <Text variant="textMediumSemiBoldWhite">{battingTeamName}</Text>
          {/* )} */}
        </View>

        {matchData?.seriesType == 'Test' &&
          battingTeamName == showInning3underTeam && (
            <HStack pt={4} alignItems="center" gap={6}>
              <Text color={colors.primaryColor1}>
                {allInningsData?.thirdInningsData?.score !== undefined &&
                  allInningsData?.thirdInningsData?.wickets !== undefined &&
                  `I3 : `}
              </Text>
              <Text variant="textSmallSemiBold">
                {allInningsData?.thirdInningsData?.score !== undefined &&
                  allInningsData?.thirdInningsData?.wickets !== undefined &&
                  `${allInningsData?.thirdInningsData?.score}/${allInningsData?.thirdInningsData?.wickets}`}
              </Text>
              <Text>
                {allInningsData?.thirdInningsData?.overs !== undefined &&
                  matchData?.overs !== undefined &&
                  `(${getOverNumber({
                    inningsKey: 'thirdInningsData',
                    actionsData,
                    ballsData,
                    goodBallsArr: cricketController.goodBallsArr,
                    isSuperOver: isSuperOverClicked,
                    seriesType: matchData?.seriesType,
                  })}${getMatchDataOvers({
                    isSuperOverClicked,
                    seriesType: matchData?.seriesType,
                    overs: matchData?.overs,
                    revisedOvers: matchData?.t2RevisedOvers,
                  })})`}
              </Text>
            </HStack>
          )}

        {matchData?.seriesType == 'Test' &&
          battingTeamName == showInning4underTeam && (
            <HStack pt={4} alignItems="center" gap={6}>
              <Text color={colors.primaryColor1}>
                {allInningsData?.fourthInningsData?.score !== undefined &&
                  allInningsData?.fourthInningsData?.wickets !== undefined &&
                  `I4 : `}
              </Text>
              <Text variant="textSmallSemiBold">
                {allInningsData?.fourthInningsData?.score !== undefined &&
                  allInningsData?.fourthInningsData?.wickets !== undefined &&
                  `${allInningsData?.fourthInningsData?.score}/${allInningsData?.fourthInningsData?.wickets}`}
              </Text>
              <Text>
                {allInningsData?.fourthInningsData?.overs !== undefined &&
                  matchData?.overs !== undefined &&
                  `(${getOverNumber({
                    inningsKey: 'fourthInningsData',
                    actionsData,
                    ballsData,
                    goodBallsArr: cricketController.goodBallsArr,
                    isSuperOver: isSuperOverClicked,
                    seriesType: matchData?.seriesType,
                  })}${getMatchDataOvers({
                    isSuperOverClicked,
                    seriesType: matchData?.seriesType,
                    overs: matchData?.overs,
                    revisedOvers: matchData?.t2RevisedOvers,
                  })})`}
              </Text>
            </HStack>
          )}

        {matchData?.seriesType == 'Test' &&
          matchData?.isFollowon == 1 &&
          currentInningsNumber == 3 && (
            <HStack pt={4} alignItems="center" gap={6}>
              {matchData?.seriesType == 'Test' && (
                <Text color={colors.primaryColor1}>
                  {allInningsData?.secondInningsData?.score !== undefined &&
                    allInningsData?.secondInningsData?.wickets !== undefined &&
                    `${
                      matchData?.teamOneName == battingTeamName ? 'I1' : 'I2'
                    } : `}
                </Text>
              )}
              <Text variant="textSmallSemiBold">
                {allInningsData?.secondInningsData?.score !== undefined &&
                  allInningsData?.secondInningsData?.wickets !== undefined &&
                  `${allInningsData?.secondInningsData?.score}/${allInningsData?.secondInningsData?.wickets}`}
              </Text>
              <Text>
                {allInningsData?.secondInningsData?.overs !== undefined &&
                  matchData?.overs !== undefined &&
                  `(${getOverNumber({
                    inningsKey: 'secondInningsData',
                    actionsData,
                    ballsData,
                    goodBallsArr: cricketController.goodBallsArr,
                    isSuperOver: isSuperOverClicked,
                    seriesType: matchData?.seriesType,
                  })}${getMatchDataOvers({
                    isSuperOverClicked,
                    seriesType: matchData?.seriesType,
                    overs: matchData?.overs,
                    revisedOvers: matchData?.t2RevisedOvers,
                  })})`}
              </Text>
            </HStack>
          )}

        {matchData?.seriesType == 'Test' &&
          matchData?.isFollowon == 1 &&
          currentInningsNumber == 4 && (
            <HStack pt={4} alignItems="center" gap={6}>
              {matchData?.seriesType == 'Test' && (
                <Text color={colors.primaryColor1}>
                  {allInningsData?.firstInningsData?.score !== undefined &&
                    allInningsData?.firstInningsData?.wickets !== undefined &&
                    `${
                      matchData?.teamOneName == battingTeamName ? 'I1' : 'I2'
                    } : `}
                </Text>
              )}
              <Text variant="textSmallSemiBold">
                {allInningsData?.firstInningsData?.score !== undefined &&
                  allInningsData?.firstInningsData?.wickets !== undefined &&
                  `${allInningsData?.firstInningsData?.score}/${allInningsData?.firstInningsData?.wickets}`}
              </Text>
              <Text>
                {allInningsData?.firstInningsData?.overs !== undefined &&
                  matchData?.overs !== undefined &&
                  `(${getOverNumber({
                    inningsKey: 'firstInningsData',
                    actionsData,
                    ballsData,
                    goodBallsArr: cricketController.goodBallsArr,
                    isSuperOver: isSuperOverClicked,
                    seriesType: matchData?.seriesType,
                  })}${getMatchDataOvers({
                    isSuperOverClicked,
                    seriesType: matchData?.seriesType,
                    overs: matchData?.overs,
                    revisedOvers: matchData?.t2RevisedOvers,
                  })})`}
              </Text>
            </HStack>
          )}

        {matchData?.seriesType == 'Test' &&
          matchData?.isFollowon == 0 &&
          currentInningsNumber == 3 && (
            <HStack pt={4} alignItems="center" gap={6}>
              {matchData?.seriesType == 'Test' && (
                <Text color={colors.primaryColor1}>
                  {allInningsData?.firstInningsData?.score !== undefined &&
                    allInningsData?.firstInningsData?.wickets !== undefined &&
                    `${
                      matchData?.teamOneName == battingTeamName ? 'I1' : 'I2'
                    } : `}
                </Text>
              )}
              <Text variant="textSmallSemiBold">
                {allInningsData?.firstInningsData?.score !== undefined &&
                  allInningsData?.firstInningsData?.wickets !== undefined &&
                  `${allInningsData?.firstInningsData?.score}/${allInningsData?.firstInningsData?.wickets}`}
              </Text>
              <Text>
                {allInningsData?.firstInningsData?.overs !== undefined &&
                  matchData?.overs !== undefined &&
                  `(${getOverNumber({
                    inningsKey: 'firstInningsData',
                    actionsData,
                    ballsData,
                    goodBallsArr: cricketController.goodBallsArr,
                    isSuperOver: isSuperOverClicked,
                    seriesType: matchData?.seriesType,
                  })}${getMatchDataOvers({
                    isSuperOverClicked,
                    seriesType: matchData?.seriesType,
                    overs: matchData?.overs,
                    revisedOvers: matchData?.t2RevisedOvers,
                  })})`}
              </Text>
            </HStack>
          )}

        {matchData?.seriesType == 'Test' &&
          matchData?.isFollowon == 0 &&
          currentInningsNumber == 4 && (
            <HStack pt={4} alignItems="center" gap={6}>
              {matchData?.seriesType == 'Test' && (
                <Text color={colors.primaryColor1}>
                  {allInningsData?.secondInningsData?.score !== undefined &&
                    allInningsData?.secondInningsData?.wickets !== undefined &&
                    `${
                      matchData?.teamOneName == battingTeamName ? 'I1' : 'I2'
                    } : `}
                </Text>
              )}
              <Text variant="textSmallSemiBold">
                {allInningsData?.secondInningsData?.score !== undefined &&
                  allInningsData?.secondInningsData?.wickets !== undefined &&
                  `${allInningsData?.secondInningsData?.score}/${allInningsData?.secondInningsData?.wickets}`}
              </Text>
              <Text>
                {allInningsData?.secondInningsData?.overs !== undefined &&
                  matchData?.overs !== undefined &&
                  `(${getOverNumber({
                    inningsKey: 'secondInningsData',
                    actionsData,
                    ballsData,
                    goodBallsArr: cricketController.goodBallsArr,
                    isSuperOver: isSuperOverClicked,
                    seriesType: matchData?.seriesType,
                  })}${getMatchDataOvers({
                    isSuperOverClicked,
                    seriesType: matchData?.seriesType,
                    overs: matchData?.overs,
                    revisedOvers: matchData?.t2RevisedOvers,
                  })})`}
              </Text>
            </HStack>
          )}

        {matchData?.seriesType == 'Test' &&
          // matchData?.isFollowon == 0 &&
          currentInningsNumber == 2 && (
            <HStack pt={4} alignItems="center" gap={6}>
              {matchData?.seriesType == 'Test' && (
                <Text color={colors.primaryColor1}>
                  {allInningsData?.secondInningsData?.score !== undefined &&
                    allInningsData?.secondInningsData?.wickets !== undefined &&
                    `I2 : `}
                </Text>
              )}
              <Text variant="textSmallSemiBold">
                {allInningsData?.secondInningsData?.score !== undefined &&
                  allInningsData?.secondInningsData?.wickets !== undefined &&
                  `${allInningsData?.secondInningsData?.score}/${allInningsData?.secondInningsData?.wickets}`}
              </Text>
              <Text>
                {allInningsData?.secondInningsData?.overs !== undefined &&
                  matchData?.overs !== undefined &&
                  `(${getOverNumber({
                    inningsKey: 'secondInningsData',
                    actionsData,
                    ballsData,
                    goodBallsArr: cricketController.goodBallsArr,
                    isSuperOver: isSuperOverClicked,
                    seriesType: matchData?.seriesType,
                  })}${getMatchDataOvers({
                    isSuperOverClicked,
                    seriesType: matchData?.seriesType,
                    overs: matchData?.overs,
                    revisedOvers: matchData?.t2RevisedOvers,
                  })})`}
              </Text>
            </HStack>
          )}

        {matchData?.seriesType == 'Test' &&
          // matchData?.isFollowon == 0 &&
          currentInningsNumber == 1 && (
            <HStack pt={4} alignItems="center" gap={6}>
              {matchData?.seriesType == 'Test' && (
                <Text color={colors.primaryColor1}>
                  {allInningsData?.firstInningsData?.score !== undefined &&
                    allInningsData?.firstInningsData?.wickets !== undefined &&
                    `I1 : `}
                </Text>
              )}
              <Text variant="textSmallSemiBold">
                {allInningsData?.firstInningsData?.score !== undefined &&
                  allInningsData?.firstInningsData?.wickets !== undefined &&
                  `${allInningsData?.firstInningsData?.score}/${allInningsData?.firstInningsData?.wickets}`}
              </Text>
              <Text>
                {allInningsData?.firstInningsData?.overs !== undefined &&
                  matchData?.overs !== undefined &&
                  `(${getOverNumber({
                    inningsKey: 'firstInningsData',
                    actionsData,
                    ballsData,
                    goodBallsArr: cricketController.goodBallsArr,
                    isSuperOver: isSuperOverClicked,
                    seriesType: matchData?.seriesType,
                  })}${getMatchDataOvers({
                    isSuperOverClicked,
                    seriesType: matchData?.seriesType,
                    overs: matchData?.overs,
                    revisedOvers: matchData?.t2RevisedOvers,
                  })})`}
              </Text>
            </HStack>
          )}

        {matchData?.seriesType !== 'Test' && currentInningsNumber == 1 && (
          <HStack pt={4} alignItems="center" gap={6}>
            {matchData?.seriesType == 'Test' && (
              <Text color={colors.primaryColor1}>
                {allInningsData?.firstInningsData?.score !== undefined &&
                  allInningsData?.firstInningsData?.wickets !== undefined &&
                  `${
                    matchData?.teamOneName == battingTeamName ? 'I1' : 'I2'
                  } : `}
              </Text>
            )}
            <Text variant="textSmallSemiBold">
              {allInningsData?.firstInningsData?.score !== undefined &&
                allInningsData?.firstInningsData?.wickets !== undefined &&
                `${allInningsData?.firstInningsData?.score}/${allInningsData?.firstInningsData?.wickets}`}
            </Text>
            <Text>
              {allInningsData?.firstInningsData?.overs !== undefined &&
                matchData?.overs !== undefined &&
                `(${getOverNumber({
                  inningsKey: 'firstInningsData',
                  actionsData,
                  ballsData,
                  goodBallsArr: cricketController.goodBallsArr,
                  isSuperOver: isSuperOverClicked,
                  seriesType: matchData?.seriesType,
                })}${getMatchDataOvers({
                  isSuperOverClicked,
                  seriesType: matchData?.seriesType,
                  overs: matchData?.overs,
                  revisedOvers: matchData?.t2RevisedOvers,
                  inningsKey: 'firstInningsData',
                  ballsPerOver,
                })})`}
            </Text>
          </HStack>
        )}

        {matchData?.seriesType !== 'Test' && currentInningsNumber == 2 && (
          <HStack pt={4} alignItems="center" gap={6}>
            {matchData?.seriesType == 'Test' && (
              <Text color={colors.primaryColor1}>
                {allInningsData?.secondInningsData?.score !== undefined &&
                  allInningsData?.secondInningsData?.wickets !== undefined &&
                  `${
                    matchData?.teamTwoName == bowlingTeamName ? 'I2' : 'I1'
                  } : `}
              </Text>
            )}
            <Text variant="textSmallSemiBold">
              {allInningsData?.secondInningsData?.score !== undefined &&
                allInningsData?.secondInningsData?.wickets !== undefined &&
                `${allInningsData?.secondInningsData?.score}/${allInningsData?.secondInningsData?.wickets}`}
            </Text>
            <Text>
              {allInningsData?.secondInningsData?.overs !== undefined &&
                matchData?.overs !== undefined &&
                `(${getOverNumber({
                  inningsKey: 'secondInningsData',
                  actionsData,
                  ballsData,
                  goodBallsArr: cricketController.goodBallsArr,
                  isSuperOver: isSuperOverClicked,
                  seriesType: matchData?.seriesType,
                })}${getMatchDataOvers({
                  isSuperOverClicked,
                  seriesType: matchData?.seriesType,
                  overs: matchData?.overs,
                  revisedOvers: matchData?.t2RevisedOvers,
                  inningsKey: 'secondInningsData',
                  ballsPerOver,
                })})`}
            </Text>
          </HStack>
        )}
      </VStack>
      <VStack
        flex={1}
        py={6}
        alignItems={'flex-end'}
        borderColor={colors.borderColor1}>
        <View px={6} py={4} borderRadius={6} bg={colors.primaryColor4}>
          {/* {isSuperOverClicked ? (
            <Text variant="textMediumSemiBoldWhite">
              {match.teamKey == 'teamOneName'
                ? battingTeamName
                : bowlingTeamName}
            </Text>
          ) : (
            <Text variant="textMediumSemiBoldWhite">
              {matchData?.[match?.teamKey]}
            </Text>
            )} */}
          <Text variant="textMediumSemiBoldWhite">{bowlingTeamName}</Text>
        </View>
        {matchData?.seriesType == 'Test' &&
          bowlingTeamName == showInning3underTeam && (
            <HStack pt={4} alignItems="center" gap={6}>
              <Text color={colors.primaryColor1}>
                {allInningsData?.thirdInningsData?.score !== undefined &&
                  allInningsData?.thirdInningsData?.wickets !== undefined &&
                  `I3 : `}
              </Text>
              <Text variant="textSmallSemiBold">
                {allInningsData?.thirdInningsData?.score !== undefined &&
                  allInningsData?.thirdInningsData?.wickets !== undefined &&
                  `${allInningsData?.thirdInningsData?.score}/${allInningsData?.thirdInningsData?.wickets}`}
              </Text>
              <Text>
                {allInningsData?.thirdInningsData?.overs !== undefined &&
                  matchData?.overs !== undefined &&
                  `(${getOverNumber({
                    inningsKey: 'thirdInningsData',
                    actionsData,
                    ballsData,
                    goodBallsArr: cricketController.goodBallsArr,
                    isSuperOver: isSuperOverClicked,
                    seriesType: matchData?.seriesType,
                  })}${getMatchDataOvers({
                    isSuperOverClicked,
                    seriesType: matchData?.seriesType,
                    overs: matchData?.overs,
                    revisedOvers: matchData?.t2RevisedOvers,
                  })})`}
              </Text>
            </HStack>
          )}

        {matchData?.seriesType == 'Test' &&
          bowlingTeamName == showInning4underTeam && (
            <HStack pt={4} alignItems="center" gap={6}>
              <Text color={colors.primaryColor1}>
                {allInningsData?.fourthInningsData?.score !== undefined &&
                  allInningsData?.fourthInningsData?.wickets !== undefined &&
                  `I4 : `}
              </Text>
              <Text variant="textSmallSemiBold">
                {allInningsData?.fourthInningsData?.score !== undefined &&
                  allInningsData?.fourthInningsData?.wickets !== undefined &&
                  `${allInningsData?.fourthInningsData?.score}/${allInningsData?.fourthInningsData?.wickets}`}
              </Text>
              <Text>
                {allInningsData?.fourthInningsData?.overs !== undefined &&
                  matchData?.overs !== undefined &&
                  `(${getOverNumber({
                    inningsKey: 'fourthInningsData',
                    actionsData,
                    ballsData,
                    goodBallsArr: cricketController.goodBallsArr,
                    isSuperOver: isSuperOverClicked,
                    seriesType: matchData?.seriesType,
                  })}${getMatchDataOvers({
                    isSuperOverClicked,
                    seriesType: matchData?.seriesType,
                    overs: matchData?.overs,
                    revisedOvers: matchData?.t2RevisedOvers,
                  })})`}
              </Text>
            </HStack>
          )}

        {matchData?.seriesType == 'Test' &&
          matchData?.isFollowon == 1 &&
          currentInningsNumber == 3 && (
            <HStack pt={4} alignItems="center" gap={6}>
              {matchData?.seriesType == 'Test' && (
                <Text color={colors.primaryColor1}>
                  {allInningsData?.firstInningsData?.score !== undefined &&
                    allInningsData?.firstInningsData?.wickets !== undefined &&
                    `${
                      matchData?.teamTwoName == bowlingTeamName ? 'I2' : 'I1'
                    } : `}
                </Text>
              )}
              <Text variant="textSmallSemiBold">
                {allInningsData?.firstInningsData?.score !== undefined &&
                  allInningsData?.firstInningsData?.wickets !== undefined &&
                  `${allInningsData?.firstInningsData?.score}/${allInningsData?.firstInningsData?.wickets}`}
              </Text>
              <Text>
                {allInningsData?.firstInningsData?.overs !== undefined &&
                  matchData?.overs !== undefined &&
                  `(${getOverNumber({
                    inningsKey: 'firstInningsData',
                    actionsData,
                    ballsData,
                    goodBallsArr: cricketController.goodBallsArr,
                    isSuperOver: isSuperOverClicked,
                    seriesType: matchData?.seriesType,
                  })}${getMatchDataOvers({
                    isSuperOverClicked,
                    seriesType: matchData?.seriesType,
                    overs: matchData?.overs,
                    revisedOvers: matchData?.t2RevisedOvers,
                  })})`}
              </Text>
            </HStack>
          )}

        {matchData?.seriesType == 'Test' &&
          matchData?.isFollowon == 1 &&
          currentInningsNumber == 4 && (
            <HStack pt={4} alignItems="center" gap={6}>
              {matchData?.seriesType == 'Test' && (
                <Text color={colors.primaryColor1}>
                  {allInningsData?.secondInningsData?.score !== undefined &&
                    allInningsData?.secondInningsData?.wickets !== undefined &&
                    `${
                      matchData?.teamTwoName == bowlingTeamName ? 'I2' : 'I1'
                    } : `}
                </Text>
              )}
              <Text variant="textSmallSemiBold">
                {allInningsData?.secondInningsData?.score !== undefined &&
                  allInningsData?.secondInningsData?.wickets !== undefined &&
                  `${allInningsData?.secondInningsData?.score}/${allInningsData?.secondInningsData?.wickets}`}
              </Text>
              <Text>
                {allInningsData?.secondInningsData?.overs !== undefined &&
                  matchData?.overs !== undefined &&
                  `(${getOverNumber({
                    inningsKey: 'secondInningsData',
                    actionsData,
                    ballsData,
                    goodBallsArr: cricketController.goodBallsArr,
                    isSuperOver: isSuperOverClicked,
                    seriesType: matchData?.seriesType,
                  })}${getMatchDataOvers({
                    isSuperOverClicked,
                    seriesType: matchData?.seriesType,
                    overs: matchData?.overs,
                    revisedOvers: matchData?.t2RevisedOvers,
                  })})`}
              </Text>
            </HStack>
          )}

        {matchData?.seriesType == 'Test' &&
          matchData?.isFollowon == 0 &&
          currentInningsNumber == 3 && (
            <HStack pt={4} alignItems="center" gap={6}>
              {matchData?.seriesType == 'Test' && (
                <Text color={colors.primaryColor1}>
                  {allInningsData?.secondInningsData?.score !== undefined &&
                    allInningsData?.secondInningsData?.wickets !== undefined &&
                    `${
                      matchData?.teamTwoName == bowlingTeamName ? 'I2' : 'I1'
                    } : `}
                </Text>
              )}
              <Text variant="textSmallSemiBold">
                {allInningsData?.secondInningsData?.score !== undefined &&
                  allInningsData?.secondInningsData?.wickets !== undefined &&
                  `${allInningsData?.secondInningsData?.score}/${allInningsData?.secondInningsData?.wickets}`}
              </Text>
              <Text>
                {allInningsData?.secondInningsData?.overs !== undefined &&
                  matchData?.overs !== undefined &&
                  `(${getOverNumber({
                    inningsKey: 'secondInningsData',
                    actionsData,
                    ballsData,
                    goodBallsArr: cricketController.goodBallsArr,
                    isSuperOver: isSuperOverClicked,
                    seriesType: matchData?.seriesType,
                  })}${getMatchDataOvers({
                    isSuperOverClicked,
                    seriesType: matchData?.seriesType,
                    overs: matchData?.overs,
                    revisedOvers: matchData?.t2RevisedOvers,
                  })})`}
              </Text>
            </HStack>
          )}

        {matchData?.seriesType == 'Test' &&
          matchData?.isFollowon == 0 &&
          currentInningsNumber == 4 && (
            <HStack pt={4} alignItems="center" gap={6}>
              {matchData?.seriesType == 'Test' && (
                <Text color={colors.primaryColor1}>
                  {allInningsData?.firstInningsData?.score !== undefined &&
                    allInningsData?.firstInningsData?.wickets !== undefined &&
                    `${
                      matchData?.teamTwoName == bowlingTeamName ? 'I2' : 'I1'
                    } : `}
                </Text>
              )}
              <Text variant="textSmallSemiBold">
                {allInningsData?.firstInningsData?.score !== undefined &&
                  allInningsData?.firstInningsData?.wickets !== undefined &&
                  `${allInningsData?.firstInningsData?.score}/${allInningsData?.firstInningsData?.wickets}`}
              </Text>
              <Text>
                {allInningsData?.firstInningsData?.overs !== undefined &&
                  matchData?.overs !== undefined &&
                  `(${getOverNumber({
                    inningsKey: 'firstInningsData',
                    actionsData,
                    ballsData,
                    goodBallsArr: cricketController.goodBallsArr,
                    isSuperOver: isSuperOverClicked,
                    seriesType: matchData?.seriesType,
                  })}${getMatchDataOvers({
                    isSuperOverClicked,
                    seriesType: matchData?.seriesType,
                    overs: matchData?.overs,
                    revisedOvers: matchData?.t2RevisedOvers,
                  })})`}
              </Text>
            </HStack>
          )}

        {matchData?.seriesType == 'Test' &&
          // matchData?.isFollowon == 0 &&
          currentInningsNumber == 2 && (
            <HStack pt={4} alignItems="center" gap={6}>
              {matchData?.seriesType == 'Test' && (
                <Text color={colors.primaryColor1}>
                  {allInningsData?.firstInningsData?.score !== undefined &&
                    allInningsData?.firstInningsData?.wickets !== undefined &&
                    `I1 : `}
                </Text>
              )}
              <Text variant="textSmallSemiBold">
                {allInningsData?.firstInningsData?.score !== undefined &&
                  allInningsData?.firstInningsData?.wickets !== undefined &&
                  `${allInningsData?.firstInningsData?.score}/${allInningsData?.firstInningsData?.wickets}`}
              </Text>
              <Text>
                {allInningsData?.firstInningsData?.overs !== undefined &&
                  matchData?.overs !== undefined &&
                  `(${getOverNumber({
                    inningsKey: 'firstInningsData',
                    actionsData,
                    ballsData,
                    goodBallsArr: cricketController.goodBallsArr,
                    isSuperOver: isSuperOverClicked,
                    seriesType: matchData?.seriesType,
                  })}${getMatchDataOvers({
                    isSuperOverClicked,
                    seriesType: matchData?.seriesType,
                    overs: matchData?.overs,
                    revisedOvers: matchData?.t2RevisedOvers,
                  })})`}
              </Text>
            </HStack>
          )}

        {matchData?.seriesType == 'Test' &&
          // matchData?.isFollowon == 0 &&
          currentInningsNumber == 1 &&
          allInningsData?.secondInningsData?.overs !== '0.0' && (
            <HStack pt={4} alignItems="center" gap={6}>
              {matchData?.seriesType == 'Test' && (
                <Text color={colors.primaryColor1}>
                  {allInningsData?.secondInningsData?.score !== undefined &&
                    allInningsData?.secondInningsData?.wickets !== undefined &&
                    `I2 : `}
                </Text>
              )}
              <Text variant="textSmallSemiBold">
                {allInningsData?.secondInningsData?.score !== undefined &&
                  allInningsData?.secondInningsData?.wickets !== undefined &&
                  `${allInningsData?.secondInningsData?.score}/${allInningsData?.secondInningsData?.wickets}`}
              </Text>
              <Text>
                {allInningsData?.secondInningsData?.overs !== undefined &&
                  matchData?.overs !== undefined &&
                  `(${getOverNumber({
                    inningsKey: 'secondInningsData',
                    actionsData,
                    ballsData,
                    goodBallsArr: cricketController.goodBallsArr,
                    isSuperOver: isSuperOverClicked,
                    seriesType: matchData?.seriesType,
                  })}${getMatchDataOvers({
                    isSuperOverClicked,
                    seriesType: matchData?.seriesType,
                    overs: matchData?.overs,
                    revisedOvers: matchData?.t2RevisedOvers,
                  })})`}
              </Text>
            </HStack>
          )}

        {matchData?.seriesType !== 'Test' && currentInningsNumber == 2 && (
          <HStack pt={4} alignItems="center" gap={6}>
            {matchData?.seriesType == 'Test' && (
              <Text color={colors.primaryColor1}>
                {allInningsData?.firstInningsData?.score !== undefined &&
                  allInningsData?.firstInningsData?.wickets !== undefined &&
                  `${
                    matchData?.teamOneName == battingTeamName ? 'I1' : 'I2'
                  } : `}
              </Text>
            )}
            <Text variant="textSmallSemiBold">
              {allInningsData?.firstInningsData?.score !== undefined &&
                allInningsData?.firstInningsData?.wickets !== undefined &&
                `${allInningsData?.firstInningsData?.score}/${allInningsData?.firstInningsData?.wickets}`}
            </Text>
            <Text>
              {allInningsData?.firstInningsData?.overs !== undefined &&
                matchData?.overs !== undefined &&
                `(${getOverNumber({
                  inningsKey: 'firstInningsData',
                  actionsData,
                  ballsData,
                  goodBallsArr: cricketController.goodBallsArr,
                  isSuperOver: isSuperOverClicked,
                  seriesType: matchData?.seriesType,
                })}${getMatchDataOvers({
                  isSuperOverClicked,
                  seriesType: matchData?.seriesType,
                  overs: matchData?.overs,
                  revisedOvers: matchData?.t2RevisedOvers,
                  inningsKey: 'firstInningsData',
                  ballsPerOver,
                })})`}
            </Text>
          </HStack>
        )}

        {matchData?.seriesType === 'PairCricket' &&
          currentInningsNumber === 1 && (
            <HStack pt={4} alignItems="center" gap={6}>
              <Text variant="textSmallSemiBold">
                {allInningsData?.secondInningsData?.score !== undefined &&
                  allInningsData?.secondInningsData?.wickets !== undefined &&
                  `${allInningsData?.secondInningsData?.score}/${allInningsData?.secondInningsData?.wickets}`}
              </Text>
              <Text>
                {
                  // allInningsData?.secondInningsData?.overs !== undefined &&
                  `(${getOverNumber({
                    inningsKey: 'secondInningsData',
                    actionsData,
                    ballsData,
                    goodBallsArr: cricketController.goodBallsArr,
                    isSuperOver: isSuperOverClicked,
                    seriesType: matchData?.seriesType,
                  })}${getMatchDataOvers({
                    isSuperOverClicked,
                    seriesType: matchData?.seriesType,
                    overs: matchData?.overs,
                    revisedOvers: matchData?.t2RevisedOvers,
                    inningsKey: 'secondInningsData',
                  })})`
                }
              </Text>
            </HStack>
          )}

        {matchData?.seriesType === '2X' &&
          currentInningsNumber === 1 &&
          isContinueFirstInnings && (
            <HStack pt={4} alignItems="center" gap={6}>
              <Text variant="textSmallSemiBold">
                {allInningsData?.secondInningsData?.score !== undefined &&
                  allInningsData?.secondInningsData?.wickets !== undefined &&
                  `${allInningsData?.secondInningsData?.score}/${allInningsData?.secondInningsData?.wickets}`}
              </Text>
              <Text>
                {allInningsData?.secondInningsData?.overs !== undefined &&
                  matchData?.overs !== undefined &&
                  `(${getOverNumber({
                    inningsKey: 'secondInningsData',
                    actionsData,
                    ballsData,
                    goodBallsArr: cricketController.goodBallsArr,
                    isSuperOver: isSuperOverClicked,
                    seriesType: matchData?.seriesType,
                  })}${getMatchDataOvers({
                    isSuperOverClicked,
                    seriesType: matchData?.seriesType,
                    overs: matchData?.overs,
                    revisedOvers: matchData?.t2RevisedOvers,
                    inningsKey: 'secondInningsData',
                  })})`}
              </Text>
            </HStack>
          )}

        {/* {matchData?.seriesType !== 'Test' && currentInningsNumber == 1 && (
          <HStack pt={4} alignItems="center" gap={6}>
            {matchData?.seriesType == 'Test' && (
              <Text color={colors.primaryColor1}>
                {allInningsData?.secondInningsData?.score !== undefined &&
                  allInningsData?.secondInningsData?.wickets !== undefined &&
                  `${
                    matchData?.teamTwoName == bowlingTeamName ? 'I2' : 'I1'
                  } : `}
              </Text>
            )}
            <Text variant="textSmallSemiBold">
              {allInningsData?.secondInningsData?.score !== undefined &&
                allInningsData?.secondInningsData?.wickets !== undefined &&
                `${allInningsData?.secondInningsData?.score}/${allInningsData?.secondInningsData?.wickets}`}
            </Text>
            <Text>
              {allInningsData?.secondInningsData?.overs !== undefined &&
                matchData?.overs !== undefined &&
                `(${getOverNumber({
                  inningsKey: 'secondInningsData',
                  actionsData,
                  ballsData,
                  goodBallsArr: cricketController.goodBallsArr,
                  isSuperOver: isSuperOverClicked,
                  seriesType: matchData?.seriesType,
                })}${getMatchDataOvers({
                  isSuperOverClicked,
                  seriesType: matchData?.seriesType,
                  overs: matchData?.overs,
                  revisedOvers: matchData?.t2RevisedOvers,
                  ballsPerOver,
                })})`}
            </Text>
          </HStack>
        )} */}
      </VStack>
    </HStack>
  );
};

export default InningsOverView;
