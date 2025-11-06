import { Dimensions } from "react-native";

// Resource: https://github.com/Nirsky/react-native-scaling-example?tab=readme-ov-file#method-3-scaling-utils
const { width, height } = Dimensions.get("window");

//Guideline sizes are based on standard ~5" screen mobile device
const guidelineBaseWidth = 350;
const guidelineBaseHeight = 680;

const scale = (size: number) => (width / guidelineBaseWidth) * size;
const verticalScale = (size: number) => (height / guidelineBaseHeight) * size;
const moderateScale = (size: number, factor = 0.5) =>
  size + (scale(size) - size) * factor;

export { moderateScale, scale, verticalScale };
