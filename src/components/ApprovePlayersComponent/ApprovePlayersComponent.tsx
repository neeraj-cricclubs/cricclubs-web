import {
  Accordion,
  AccordionContent,
  AccordionHeader,
  AccordionItem,
  AccordionTrigger,
  Divider,
  HStack,
  Image,
  Pressable,
  Text,
  VStack,
} from "@gluestack-ui/themed";
import React, { useCallback, useRef } from "react";
import { Platform } from "react-native";
import More from "../../../assets/svgs/more.svg";
import { ProfileClaims } from "../../interfaces/LeagueControlPanelInterface";
import { newDesignColors } from "../../styles/colors";
import { getProfileImageUrl } from "../../utils/common";
import { APPROVE, CC_PLAYER_ID, REJECT } from "../../utils/strings";
import {
  ActionSheetComponent,
  ActionSheetComponentRefProps,
} from "../ActionSheetComponent";
import { ConditionalRender } from "../ConditionalRender";
import { HtmlEntitiesText } from "../HtmlEntitiesText";
import { LabeledValueWithBorder } from "../LabeledValueWithBorder";

let FastImage: any;
if (Platform.OS !== "web") {
  FastImage = require("react-native-fast-image").default;
}

interface LabelValue {
  label: string;
  value: string | number | string[] | undefined; // value can be a string, number, array of strings, or undefined
}

interface PlayerData {
  playerName: string;
  playerId: number;
  icon: string | undefined;
  dynamicData: LabelValue[][];
}

interface ApprovePlayersComponentProps {
  data: PlayerData[];
  approveRejectCallBack: ({
    playerId,
    action,
  }: {
    playerId: number;
    action: "approve" | "reject";
  }) => void;
}

export const ApprovePlayersComponent = ({
  data,
  approveRejectCallBack,
}: ApprovePlayersComponentProps) => {
  const actionSheetRef = useRef<ActionSheetComponentRefProps>(null);

  const selectedPlayerRef = useRef<ProfileClaims | null>();

  const actionSheetItems = [
    {
      title: APPROVE,
      action: () => {
        approveRejectCallBack({
          playerId: selectedPlayerRef.current,
          action: "approve",
        });
      },
      imageSource: "",
    },
    {
      title: REJECT,
      action: () => {
        approveRejectCallBack({
          playerId: selectedPlayerRef.current,
          action: "reject",
        });
      },
      imageSource: "",
    },
  ];

  const AccordionHeaderComponent = useCallback(
    ({
      name,
      icon,
      playerId,
    }: {
      name: string;
      icon: string | null;
      playerId: number;
    }) => {
      return (
        <AccordionHeader>
          <AccordionTrigger px={0} py={0}>
            {({ isExpanded }) => {
              return (
                <VStack px={10} flex={1}>
                  <HStack
                    my={10}
                    flex={1}
                    borderTopLeftRadius={14}
                    borderTopRightRadius={14}
                    alignItems="center"
                    justifyContent="space-between"
                  >
                    <HStack gap={10} alignItems="center">
                      <ConditionalRender
                        condition={Platform.OS === "web"}
                        ifTrue={
                          <Image
                            source={{
                              uri: getProfileImageUrl(icon),
                            }}
                          />
                        }
                        ifFalse={
                          <FastImage
                            source={{
                              uri: getProfileImageUrl(icon),
                            }}
                            style={{
                              height: 37,
                              width: 37,
                              borderRadius: 15000,
                            }}
                          />
                        }
                      />

                      <VStack gap={6}>
                        <HtmlEntitiesText
                          text={name}
                          variant="semiBoldText12Black"
                        />
                        <HStack alignItems="center">
                          <Text variant="regularText10Grey1">{`${CC_PLAYER_ID} `}</Text>
                          <Text variant="semiBoldMediumText10Black">
                            {playerId}
                          </Text>
                        </HStack>
                      </VStack>
                    </HStack>
                    <Pressable
                      onPress={() => {
                        selectedPlayerRef.current = playerId;
                        actionSheetRef.current?.open();
                      }}
                      transform={[{ rotate: isExpanded ? "180deg" : "0deg" }]}
                    >
                      <More />
                    </Pressable>
                  </HStack>
                  {isExpanded && (
                    <Divider px={10} h={1} bg={newDesignColors.borderColor} />
                  )}
                </VStack>
              );
            }}
          </AccordionTrigger>
        </AccordionHeader>
      );
    },
    []
  );

  return (
    <>
      <Accordion
        mb={15}
        gap={15}
        rounded={14}
        elevation={0}
        type="multiple"
        isDisabled={false}
        isCollapsible={true}
        bg={newDesignColors.backgroundColor}
      >
        {data?.map((item, index: number) => (
          <AccordionItem
            key={index}
            rounded={14}
            borderWidth={1}
            value={`${item?.playerId}`}
            borderColor={newDesignColors.borderColor}
          >
            <AccordionHeaderComponent
              name={item?.playerName}
              playerId={item?.playerId}
              icon={item?.icon}
            />
            <AccordionContent px={12} gap={10} marginTop={12} marginBottom={0}>
              {item?.dynamicData?.map((group, groupIndex: number) => (
                // Handling each group of labeled values
                <HStack key={index} flex={1} alignItems="center">
                  <React.Fragment key={groupIndex}>
                    {group?.map((labelItem, labelIndex: number) => (
                      <React.Fragment key={labelIndex}>
                        <LabeledValueWithBorder
                          label={labelItem.label}
                          value={labelItem?.value || "N/A"}
                          valueVariant={
                            labelItem?.label === "Joining Team"
                              ? "semiBoldText10Orange"
                              : "semiBoldMediumText10Black"
                          }
                        />
                      </React.Fragment>
                    ))}
                  </React.Fragment>
                </HStack>
              ))}
            </AccordionContent>
          </AccordionItem>
        ))}
      </Accordion>

      <ActionSheetComponent
        ref={actionSheetRef}
        actionSheetItems={actionSheetItems}
        title={selectedPlayerRef.current?.playerName}
      />
    </>
  );
};
