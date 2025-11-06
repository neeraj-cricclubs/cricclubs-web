import { ScrollView, View } from "@gluestack-ui/themed";
import { useIsFocused } from "@react-navigation/native";
import React, {
  forwardRef,
  useEffect,
  useImperativeHandle,
  useRef,
  useState,
} from "react";
import { useSelector } from "react-redux";
import {
  getMyClubsThunk,
  getStatsThunk,
} from "../../../../../../../../../api/thunks/userProfileThunk";
import { ConditionalRender } from "../../../../../../../../../components/ConditionalRender";
import LoaderComponent from "../../../../../../../../../components/LoaderComponent";
import {
  getMyLeagues,
  getPlayerConnections,
  getSelectedPlayerId,
  getUserDetails,
} from "../../../../../../../../../store/selector";
import { dispatch } from "../../../../../../../../../store/store";
import { MyConnections } from "./components/MyConnections";
import { MyInfo } from "./components/MyInfo";
import { MyLeagues } from "./components/MyLeagues";

export const AboutScreen = forwardRef(({}, ref) => {
  const myLeagues = useSelector(getMyLeagues);
  const userDetails = useSelector(getUserDetails);
  const selectedPlayerId = useSelector(getSelectedPlayerId);
  const connectionsList = useSelector(getPlayerConnections);

  const isFocused = useIsFocused();

  const [isLoading, setIsLoading] = useState(!userDetails);

  const initialRender = useRef(true);

  const getData = async () => {
    initialRender.current && !userDetails && setIsLoading(true);

    await Promise.all([
      dispatch(getStatsThunk({ playerId: Number(selectedPlayerId) })),
      dispatch(getMyClubsThunk({ playerId: Number(userDetails?.userId) })),
    ]);

    initialRender.current = false;

    setIsLoading(false);
  };

  useEffect(() => {
    if (isFocused) {
      getData();
    }
  }, [isFocused]);

  useImperativeHandle(
    ref,
    () => {
      return {
        onRefresh: getData,
      };
    },
    []
  );

  return (
    // <ConditionalRender
    //   condition={isFocused}
    //   ifTrue={
    <ConditionalRender
      condition={isLoading}
      ifTrue={
        <View h={200}>
          <LoaderComponent />
        </View>
      }
      ifFalse={
        <ScrollView>
          <MyInfo />
          {myLeagues && myLeagues?.length > 0 && <MyLeagues />}
          {connectionsList && connectionsList?.length > 0 && <MyConnections />}
        </ScrollView>
      }
    />

    //   }
    //   ifFalse={<LoaderComponent />}
    // />
  );
});
