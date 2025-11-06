import { useIsFocused } from "@react-navigation/native";
import React, { forwardRef } from "react";
import { useSelector } from "react-redux";
import { AlbumsComponent } from "../../../../../../../components/AlbumsComponent";
import {
  getSelectedLeague,
  getSelectedTeam,
} from "../../../../../../../store/selector";
import { useTranslation } from "react-i18next";

export const AlbumsScreen = forwardRef(({}, ref) => {
  const selectedLeague = useSelector(getSelectedLeague);
  const selectedTeam = useSelector(getSelectedTeam);
  const { t } = useTranslation();

  return (
    // <ConditionalRender
    //   condition={isFocused}
    //   ifTrue={
    <AlbumsComponent
      clubId={selectedLeague?.clubId}
      teamId={selectedTeam}
      ref={ref}
      emptyDataString={t("TEAM_ALBUMS_EMPTY")}
    />
    //   }
    //   ifFalse={<LoaderComponent />}
    // />
  );
});
