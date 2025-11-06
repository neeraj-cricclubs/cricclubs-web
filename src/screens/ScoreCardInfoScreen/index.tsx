import React, { useCallback, useMemo } from "react";
import { InlineAdBanner } from "../../components/AdComponent/AdBanner";
import { FixtureCardAnimatedScrollView } from "../../components/FixtureCardAnimatedScrollView";
import { scorecardAdUnitIds } from "../../utils/constants";
import { PlayersToWatchOut } from "./PlayersToWatchOut";
import { PreviousEncounters } from "./PreviousEncounters";
import { RecentForms } from "./RecentForms";
import { SquadsComponent } from "./SquadsComponent";
import { VenueStats } from "./VenueStats";

export const ScoreCardInfoScreen = React.memo(() => {
  const data = useMemo(
    () => [
      { id: "1", component: <SquadsComponent /> },
      { id: "2", component: <RecentForms /> },
      {
        id: "10",
        component: (
          // <AdScreen
          //   adUnitId={scorecardAdUnitIds[2].id}
          //   sizes={scorecardAdUnitIds[2].sizes}
          //   style={{ marginTop: 15 }}
          // />
          <InlineAdBanner
            style={{
              marginTop: 15,
            }}
            adUnitId={scorecardAdUnitIds[1].id}
          />
        ),
      },
      { id: "3", component: <PreviousEncounters /> },
      { id: "4", component: <PlayersToWatchOut /> },
      {
        id: "5",
        component: <VenueStats />,
      },
      // {
      //   id: "11",
      //   component: (
      //     <AdScreen
      //       adUnitId={stickyFooterAdUnitId[0].id}
      //       sizes={stickyFooterAdUnitId[0].sizes}
      //       style={{ marginTop: 15 }}
      //     />
      //   ),
      // },
    ],
    []
  );

  const keyExtractor = useCallback((_, index) => index.toString(), []);

  const renderItem = useCallback(({ item }) => item?.component, []);

  return (
    <FixtureCardAnimatedScrollView
      renderType="flashList"
      flashListProps={{
        data,
        renderItem,
        keyExtractor,
        estimatedItemSize: 179,
      }}
    />
  );
});
