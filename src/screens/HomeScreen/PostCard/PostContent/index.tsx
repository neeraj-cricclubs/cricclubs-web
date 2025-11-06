import { HStack, Pressable, Text, VStack } from "@gluestack-ui/themed";
import { NavigationProp, useNavigation } from "@react-navigation/native";
import React, { useState } from "react";
import RenderHTML from "react-native-render-html";
import { fonts } from "../../../../../config/tokens";
import { ConditionalRender } from "../../../../components/ConditionalRender";
import { AppStackParamList } from "../../../../routes/AppStack";
import { newDesignColors } from "../../../../styles/colors";
import { width } from "../../../../utils/common";
import { PostContentProps } from "./PostContent.interface";

export const PostContent = ({ postData }: PostContentProps) => {
  const navigation = useNavigation<NavigationProp<AppStackParamList>>();
  // Remove empty <p> tags
  const cleanedHTML = postData?.content?.replace(/<p>\s*<\/p>/g, "");
  const [showFull, setShowFull] = useState(false);
  
  
  const plainText = postData?.content?.replace(/<[^>]+>/g, "") || "";
  
  // Better line calculation based on actual text rendering
  // Assuming average characters per line based on font size and container width
  const avgCharsPerLine = Math.floor((width - 26) / 6); // Approximation based on font size 11
  const minLines = 4;
  const maxPreviewLines = 4;
  const estimatedTotalLines = Math.ceil(plainText.length / avgCharsPerLine);
  const shouldShowSeeMore = estimatedTotalLines > maxPreviewLines;
  
  // Calculate characters to show for 4 lines
  const previewCharLimit = avgCharsPerLine * maxPreviewLines;

  // Function to truncate the text, ensuring we don’t cut in the middle of a word
  const truncateText = (text: string, limit: number) => {
    if (text.length <= limit) return text;
    const truncated = text.slice(0, limit);
    const lastSpace = truncated.lastIndexOf(" ");
    return lastSpace > 0 ? truncated.slice(0, lastSpace) + "..." : truncated + "...";
  };

  const onPressHashTag = (hashTag: string) => {
    navigation.navigate("HashTagPostsScreen", { hashTag });
  };

  return (
    <VStack px={13} bg={newDesignColors.white} pt={10}>
      <ConditionalRender
        condition={showFull}
        ifTrue={
          <RenderHTML
            contentWidth={width}
            source={{
              html: cleanedHTML ?? "",
            }}
            tagsStyles={{
              p: {
                fontSize: 11,
                fontWeight: "400",
                lineHeight: 20,
                color: newDesignColors.dotColor,
                fontFamily: fonts.secondary_medium,
                padding: 0,
                margin: 0,
              },
              a: {
                color: newDesignColors.primaryColor, // Adjust the link color
                textDecorationLine: "none", // Prevent underline if not required
                padding: 0,
                margin: 0,
              },
              span: {
                backgroundColor: "transparent", // Remove background color from span if needed
                padding: 0,
                margin: 0,
              },
            }}
          />
        }
        ifFalse={
          <Text variant="regularText11Black" lineHeight={20} pb={10}>
            {truncateText(plainText, previewCharLimit)}
          </Text>
        }
      />

      {shouldShowSeeMore && !showFull && (
        <Pressable onPress={() => setShowFull(!showFull)} pb={10}>
          <Text variant="semiBoldText11Primary">{"...Read More"}</Text>
        </Pressable>
      )}

      {(postData?.hashTags?.length ?? 0) > 0 && (
        <HStack pb={10} gap={5}>
          {postData?.hashTags?.map((item) => (
            <Pressable
              onPress={() =>
                !postData?.disableOnClickHashTag && onPressHashTag(item)
              }
            >
              <Text variant="semiBoldText11Primary">{item}</Text>
            </Pressable>
          ))}
        </HStack>
      )}
    </VStack>
  );
};
