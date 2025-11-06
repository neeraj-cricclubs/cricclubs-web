import React from "react";
import { AdBanner } from "../../../../../../../../components/AdComponent/AdBanner";
import { UserProfileTopTabs } from "../../../../../../../../routes/UserProfileTopTabs";
import { stickyFooterAdUnitId } from "../../../../../../../../utils/constants";

export const UserProfileTabs = ({
  navigation,
  route,
}: {
  navigation: any;
  route: {
    params: {
      makeUserDetailsApiCall: boolean;
      initialTab?: number;
      fromDeepLink?: boolean;
    };
  };
}) => {
  const { makeUserDetailsApiCall, initialTab, fromDeepLink } =
    route?.params ?? {};
  return (
    <>
      <UserProfileTopTabs
        makeUserDetailsApiCall={makeUserDetailsApiCall}
        initialTab={initialTab}
        fromDeepLink={fromDeepLink}
      />
      <AdBanner adUnitId={stickyFooterAdUnitId[0].id} />
    </>
  );
};
