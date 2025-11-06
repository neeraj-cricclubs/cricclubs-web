import { Text } from "@gluestack-ui/themed";
import React, { useState } from "react";
import { useSelector } from "react-redux";
import { getSelectedFixtureDetails } from "../../store/selector";
import { setBluetoothError } from "../../store/slices/blutoothErrorSlice";
import { dispatch, ReducerState } from "../../store/store";
import { connectAndSendToHC05 } from "../../utils/common";
import { BgLoader } from "../BgLoader";
import ModalComponent from "../ModalComponent";

export const BluetoothErrorModal = () => {
  const selectedFixtureDetails = useSelector(getSelectedFixtureDetails);
  const blutoothError = useSelector(
    (state: ReducerState) => state?.blutoothError
  );

  const [loading, setLoading] = useState(false);

  const onCloseHandler = () => {
    dispatch(
      setBluetoothError({
        show: false,
        error: "",
      })
    );
  };

  const onClickOk = async () => {
    onCloseHandler();
    setLoading(true);
    await connectAndSendToHC05({ matchId: selectedFixtureDetails?.matchId });
    setLoading(false);
  };

  return (
    <>
      {loading && <BgLoader />}
      <ModalComponent
        showModal={blutoothError?.show}
        onClickOk={onClickOk}
        rightButtonTitle={"Try Again"}
        onClickCancel={onCloseHandler}
        onClose={onCloseHandler}
        headerTitle="Connection Error"
      >
        <Text variant="semiBoldText12Black">{blutoothError?.error}</Text>
      </ModalComponent>
    </>
  );
};
