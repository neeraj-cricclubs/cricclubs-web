import { newDesignColors } from "../../styles/colors";

export const availablityDataObj: { [key: string]: string } = {
  NS: "Not Sure Players",
  NA: "Not Available Players",
  A: "Available Players",
  NR: "Yet To Respond Players",
  SP: "Selected Players",
};

export const availablityImagesObj: { [key: string]: string } = {
  NS: require("../../../assets/icons/questionMark.png"),
  NA: require("../../../assets/icons/crossIcon.png"),
  A: require("../../../assets/icons/successIcon.png"),
  NR: require("../../../assets/icons/reply.png"),
  SP: require("../../../assets/icons/successIcon.png"),
};

export const availablityColorObj: { [key: string]: string } = {
  NS: newDesignColors.orange,
  NA: newDesignColors.red,
  A: newDesignColors.lightGreen,
  NR: newDesignColors.primaryColor,
  SP: newDesignColors.lightGreen,
};
