import { newDesignColors } from "../../styles/colors";

export type Role = "Recent" | "Playing" | "Following";

export const getColor = ({ role }: { role: Role }) => {
  if (role === "Recent") return newDesignColors.primaryColor;
  else if (role === "Playing") return newDesignColors.lightGreen;
  else if (role === "Following") return newDesignColors.orange;
};

export const getTextColor = ({ role }: { role: Role }) => {
  if (role === "Recent") return newDesignColors.white;
  else if (role === "Playing") return newDesignColors.black;
  else if (role === "Following") return newDesignColors.white;
};
