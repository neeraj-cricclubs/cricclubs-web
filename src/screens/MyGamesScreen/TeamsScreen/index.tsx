import {
  Accordion,
  AccordionContent,
  AccordionHeader,
  AccordionItem,
  AccordionTrigger,
  HStack,
  Image,
  RefreshControl,
  ScrollView,
  Text,
} from "@gluestack-ui/themed";
import { useIsFocused } from "@react-navigation/native";
import { t } from "i18next";
import React, { useCallback, useEffect, useRef, useState } from "react";
import { useSelector } from "react-redux";
import { getMyTeamsThunk } from "../../../api/thunks/teamsThunk";
import { ConditionalRender } from "../../../components/ConditionalRender";
import { EmptyDataComponent } from "../../../components/EmptyDataComponent";
import LoaderComponent from "../../../components/LoaderComponent";
import { SkipLoginComponent } from "../../../components/SkipLoginComponent";
import { getMyTeamsData, getSkipLogin } from "../../../store/selector";
import { dispatch } from "../../../store/store";
import { newDesignColors } from "../../../styles/colors";
import { TeamsCard } from "../../TeamsCard";
import { useTranslation } from "react-i18next";

interface Team {
  teamID: number;
  teamName: string;
  teamCode: string;
  captainName: string;
  captain: number;
  viceCaptainName: string;
  viceCaptain: number;
  logo_file_path: string;
  groupName: any;
  group: number;
  canUpdate: number;
  canDelete: number;
  clubId: number;
  clubName: string;
  seriesId: number;
  seriesName: string;
  dateCreated: string;
  sport: string;
}

interface MyTeams {
  "Current Teams": Team[] | [];
  "Past Teams": Team[] | [];
}

export const TeamsScreen = () => {
  const skipLogin = useSelector(getSkipLogin);
  const teamsList = useSelector(getMyTeamsData);
  const initialRender = useRef(true);

  const { t } = useTranslation();

  const [isLoading, setIsLoading] = useState(
    !(Object?.keys(teamsList ?? {})?.length > 0)
  );
  // const [teamsList, setTeamsList] = useState<MyTeams>({
  //   "Current Teams": [],
  //   "Past Teams": [],
  // });

  const isFocused = useIsFocused();

  const getTeamsData = async () => {
    initialRender.current &&
      !(Object?.keys(teamsList ?? {})?.length > 0) &&
      setIsLoading(true);
    await dispatch(getMyTeamsThunk());

    setIsLoading(false);
  };

  useEffect(() => {
    if (isFocused) {
      if (!skipLogin) getTeamsData();
    }
  }, [isFocused]);

  const AccordionHeaderComponent = useCallback(
    ({ title }: { title: string }) => {
      return (
        <AccordionHeader>
          <AccordionTrigger px={0} py={0}>
            {({ isExpanded }) => {
              return (
                <HStack
                  px={12}
                  py={17}
                  flex={1}
                  borderTopLeftRadius={14}
                  borderTopRightRadius={14}
                  borderBottomWidth={isExpanded ? 1 : 0}
                  alignItems="center"
                  justifyContent="space-between"
                  borderColor={newDesignColors.borderColor}
                >
                  <Text>{title}</Text>
                  <Image
                    w={23}
                    h={23}
                    alt=""
                    transform={[{ rotate: isExpanded ? "180deg" : "0deg" }]}
                    source={require("../../../../assets/icons/arrowDropdown.png")}
                  />
                </HStack>
              );
            }}
          </AccordionTrigger>
        </AccordionHeader>
      );
    },
    []
  );

  if (skipLogin) {
    return <SkipLoginComponent />;
  }

  return isLoading ? (
    <LoaderComponent />
  ) : (
    <ConditionalRender
      condition={Object?.keys(teamsList ?? {})?.length > 0}
      ifTrue={
        <ScrollView
          flex={1}
          contentContainerStyle={{
            alignItems: "center",
            paddingHorizontal: 13,
            paddingBottom: 120,
            backgroundColor: newDesignColors.backgroundColor,
          }}
          refreshControl={
            <RefreshControl
              refreshing={isLoading}
              onRefresh={getTeamsData}
              colors={[newDesignColors.primaryColor]}
            />
          }
        >
          <Accordion
            gap={15}
            rounded={14}
            elevation={0}
            defaultValue={[Object.keys(teamsList ?? {})?.[0]]}
            isDisabled={false}
            type="multiple"
            isCollapsible={true}
            bg={"transparent"}
          >
            {(Object.keys(teamsList ?? {}) as (keyof MyTeams)[])?.map(
              (item, index) => (
                <AccordionItem
                  value={item}
                  key={index}
                  rounded={14}
                  borderWidth={1}
                  borderColor={newDesignColors.borderColor}
                >
                  <AccordionHeaderComponent title={item} />
                  <AccordionContent
                    px={12}
                    gap={10}
                    marginTop={12}
                    marginBottom={0}
                  >
                    {teamsList?.[item]?.length > 0 ? (
                      teamsList?.[item]?.map((team: Team, index: number) => (
                        <React.Fragment key={index}>
                          <TeamsCard
                            leagueName={team?.clubName}
                            seriesName={team?.seriesName}
                            teamLogo={team?.logo_file_path}
                            teamName={team?.teamName}
                            seriesId={team?.seriesId}
                            teamId={team?.teamID}
                            clubId={team?.clubId}
                            sport={team?.sport}
                          />
                        </React.Fragment>
                      ))
                    ) : (
                      <Text textAlign="center" variant="mediumText12Black">
                        {t("NO_TEAMS_PRESENT")}
                      </Text>
                    )}
                  </AccordionContent>
                </AccordionItem>
              )
            )}
          </Accordion>
        </ScrollView>
      }
      ifFalse={<EmptyDataComponent title={t("SERIES_TEAMS_EMPTY_NORMAL")} />}
    />
  );
};
