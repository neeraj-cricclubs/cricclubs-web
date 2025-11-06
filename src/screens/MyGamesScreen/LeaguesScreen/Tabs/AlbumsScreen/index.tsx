import React, { forwardRef } from "react";
import { useSelector } from "react-redux";
import { AlbumsComponent } from "../../../../../components/AlbumsComponent";
import { getSelectedLeague } from "../../../../../store/selector";

export const AlbumsScreen = forwardRef(
  ({ emptyDataString }: { emptyDataString?: string }, ref) => {
    const selectedLeague = useSelector(getSelectedLeague);

    return (
      <AlbumsComponent
        clubId={selectedLeague?.clubId}
        ref={ref}
        emptyDataString={emptyDataString}
      />
    );
  }
);
