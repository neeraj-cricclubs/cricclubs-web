export const reviewForTypes = ["Extra", "Wicket"];
export const extrasTypes = { nb: "No Ball", wd: "Wide" };

export const yesOrNoOptions = [
  { id: "Yes", value: "Yes" },
  { id: "No", value: "No" },
];

export const outOrNotoutOptions = [
  { id: "Out", value: "Out" },
  { id: "Not Out", value: "Not Out" },
];

export const objectToArrayConverter = (obj: Record<string, any>) => {
  return Object.entries(obj).map(([key, value]) => ({
    id: key,
    value,
  }));
};
