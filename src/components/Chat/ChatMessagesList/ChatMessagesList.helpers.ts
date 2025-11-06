import moment from "moment";
import { ChatMessages } from "../../../interfaces/ChatInterface";

export const groupMessagesByDate = (messages: ChatMessages[]) => {
  // Sort messages in descending order (latest first)
  const sortedMessages = [...messages].sort(
    (a, b) => b.timestamp - a.timestamp
  );

  const grouped = sortedMessages.reduce(
    (acc: { date: string; data: ChatMessages[] }[], message) => {
      const date = moment(message.timestamp).format("YYYY-MM-DD");
      let existingGroup = acc.find((group) => group.date === date);

      if (!existingGroup) {
        existingGroup = { date, data: [] };
        acc.push(existingGroup);
      }

      existingGroup.data.push(message);
      return acc;
    },
    []
  );

  return grouped;
};

export const getLastSectionAndItem = (groupedMessages: any) => {
  if (groupedMessages.length === 0) return null; // No sections

  const lastSectionIndex = groupedMessages.length - 1;
  const lastSection = groupedMessages[lastSectionIndex];

  if (lastSection.data.length === 0) return null; // Empty section

  const lastItemIndex = lastSection.data.length - 1;
  const lastItem = lastSection.data[lastItemIndex];

  return {
    lastSectionIndex,
    lastItemIndex,
    lastSection,
    lastItem,
  };
};
