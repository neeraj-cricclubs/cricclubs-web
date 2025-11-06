import {ChatMessages} from '../../../interfaces/ChatInterface';

interface GroupedData {
  media: ChatMessages[];
  docs: ChatMessages[];
  links: ChatMessages[];
}

export const groupData = ({
  messages,
}: {
  messages: ChatMessages[];
}): GroupedData => {
  return messages?.reduce<GroupedData>(
    (groupedData, item) => {
      switch (item?.msgType) {
        case 'IMAGE':
        case 'VIDEO':
          groupedData.media.push(item);
          break;
        case 'LOCATION':
          groupedData.links.push(item);
          break;
        case 'doc':
          groupedData.docs.push(item);
          break;
        default:
          break;
      }
      return groupedData;
    },
    {media: [], docs: [], links: []},
  );
};

export const groupByYearAndMonth = data => {
  const currentYear = new Date().getFullYear();

  return data?.reduce((acc, curr) => {
    const messageDate = new Date(curr.timestamp);
    const year = messageDate.getFullYear();
    const month = messageDate.getMonth(); // 0-based month (0 = January)

    // if (year === currentYear) {
    //   // Group by month for the current year
    //   if (!acc[currentYear]) {
    //     acc[currentYear] = {};
    //   }
    //   if (!acc[currentYear][month]) {
    //     acc[currentYear][month] = [];
    //   }
    //   acc[currentYear][month].push(curr);
    // } else {
    // For years other than the current year, keep them as a separate group
    if (!acc[year]) {
      acc[year] = [];
    }
    acc[year].push(curr);
    // }

    return acc;
  }, {});
};
