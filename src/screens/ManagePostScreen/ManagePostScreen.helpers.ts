import { FormValues } from "./ManagePostScreen.interface";

export const formInitialValues = {
  content: "",
  imageUrl: [],
  shareWith: undefined,
};

export const extractHashtagsAndCleanHTML = (
  htmlContent: string
): { hashtags: string[]; cleanedHTML: string } => {
  // Regex to match hashtags
  const hashtagRegex = /#\w+/g;

  // Extract hashtags
  const matches = htmlContent.match(hashtagRegex);
  const hashTags = matches ? [...new Set(matches)] : [];

  // Remove hashtags from HTML content
  const cleanedHTML = htmlContent
    .replace(hashtagRegex, "")
    .replace(/\s{2,}/g, " ")
    .trim();

  return { hashTags, cleanedHTML };
};

export const appendHashtagsToHTML = (
  cleanedHTML: string,
  hashtags: string[]
): string => {
  if (hashtags.length === 0) return cleanedHTML; // Return as is if no hashtags exist

  const hashtagsString = hashtags.join(" "); // Convert array to space-separated string
  return `${cleanedHTML} ${hashtagsString}`.trim(); // Append hashtags at the end
};

export const convertToPayload = (values: FormValues) => {
  const { hashTags, cleanedHTML } = extractHashtagsAndCleanHTML(
    values?.content ?? ""
  );
  return {
    content: cleanedHTML,
    imageUrl: values.imageUrl?.filter((item) => item !== "")?.join(","),
    hashTags,
    imageUrlMeta: "",
    title: "",
    videoUrl: "",
    sendCricClubsNotifications: 1,
  };
};
