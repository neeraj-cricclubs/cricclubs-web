import { Image, Pressable, Text } from "@gluestack-ui/themed";
import { t } from "i18next";
import React, {
  forwardRef,
  useCallback,
  useImperativeHandle,
  useState,
} from "react";
import { ConditionalRender } from "../ConditionalRender";
import ModalComponent from "../ModalComponent";
import { Radio } from "../Radio";
import { availablityData } from "./AvailablityModal.helpers";
import { AvailablityModalProps } from "./AvailablityModal.interface";

export const AvailablityModal = forwardRef(
  ({ callBack }: AvailablityModalProps, ref) => {
    const [openAvailablityModal, setOpenAvailibilityModal] = useState(false);
    const [selectedAvailibilityStatus, setSelectedAvailibilityStatus] =
      useState<string>();

    const availabilityModalCloseHandler = useCallback(() => {
      setOpenAvailibilityModal(false);
    }, []);

    const selectAvailabilityStatusHandler = useCallback((status?: string) => {
      setSelectedAvailibilityStatus(status);
    }, []);

    useImperativeHandle(
      ref,
      () => {
        return {
          openModal: () => {
            setOpenAvailibilityModal(true);
          },
          closeModal: () => {
            setOpenAvailibilityModal(false);
          },
        };
      },
      []
    );

    return (
      <ConditionalRender
        condition={openAvailablityModal}
        ifTrue={
          <ModalComponent
            showModal={openAvailablityModal}
            onClickCancel={availabilityModalCloseHandler}
            onClose={availabilityModalCloseHandler}
            headerTitle={t("SELECT_AVAILABILITY")}
            contentStyle={{ width: "70%" }}
            showHeaderDivider
            showFooterDivider
            onClickOk={() =>
              selectedAvailibilityStatus
                ? callBack?.(selectedAvailibilityStatus)
                : availabilityModalCloseHandler()
            }
          >
            {availablityData?.map((item) => (
              <Pressable
                key={item?.value}
                flexDirection="row"
                alignItems="center"
                gap={15}
                onPress={() => {
                  selectAvailabilityStatusHandler(item?.value);
                }}
              >
                <Radio
                  isActive={selectedAvailibilityStatus === item?.value}
                  handlePress={() => {
                    selectAvailabilityStatusHandler(item?.value);
                  }}
                />
                <Image
                  source={item?.image}
                  h={item?.imageHeight}
                  w={item?.imageWidth}
                  alt=""
                />
                <Text variant="mediumTextBlack">{item?.title}</Text>
              </Pressable>
            ))}
          </ModalComponent>
        }
        ifFalse={<></>}
      />
    );
  }
);
