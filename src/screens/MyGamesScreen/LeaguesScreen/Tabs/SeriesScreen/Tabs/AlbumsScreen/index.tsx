import React, { forwardRef } from "react";
import { useSelector } from "react-redux";
import { AlbumsComponent } from "../../../../../../../components/AlbumsComponent";
import { getSelectedLeague } from "../../../../../../../store/selector";
import { useTranslation } from "react-i18next";

export const AlbumsScreen = forwardRef(({}, ref) => {
  const selectedLeague = useSelector(getSelectedLeague);
  const { t } = useTranslation();
  return (
    // <ConditionalRender
    //   condition={isFocused}
    //   ifTrue={<AlbumsComponent clubId={selectedLeague?.clubId} ref={ref} />}
    //   ifFalse={<LoaderComponent />}
    // />
    <AlbumsComponent
      clubId={selectedLeague?.clubId}
      ref={ref}
      emptyDataString={t("SERIES_ALBUMS_EMPTY")}
    />
  );
});
