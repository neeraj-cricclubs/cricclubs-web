import { FormikErrors } from "formik";

export const getFormattedErrorString = <T extends {}>(
  errors: FormikErrors<T>,
  chunkSize = 3
): string => {
  const messages = Object.values(errors);
  let result = "";

  for (let i = 0; i < messages.length; i += chunkSize) {
    const chunk = messages.slice(i, i + chunkSize);
    chunk.forEach((msg, idx) => {
      result += `${idx + 1}. ${msg}\n`;
    });

    if (i + chunkSize < messages.length) {
      result += `so on...\n`;
      break; // Stop after first chunk with "so on..." indication
    }
  }

  return result.trim(); // Remove trailing newline
};
