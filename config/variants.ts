import { TextStyle } from "react-native";
import { newDesignColors } from "../src/styles/colors";
import { colors, fonts, fontSizes } from "./tokens";

export type TextVariants =
  | "heading"
  | "textLargeSemiBold"
  | "textLargeSemiBoldPrimary"
  | "headingWhite"
  | "defaultText"
  | "textMediumSemiBold"
  | "textSmallBold"
  | "textSmallSemiBold"
  | "textSmallGray"
  | "textLargeBoldWhite"
  | "textLarge"
  | "textLargeBold"
  | "textSmallSemiBoldWhite"
  | "textMediumSemiBoldWhite"
  | "textMediumSemiBoldPrimary"
  | "mediumText12Grey2"
  | "textSmallSemiBoldPrimary"
  | "mediumText14Grey1"
  | "mediumText14Black"
  | "mediumText14DeleteButtonColor"
  | "headerText"
  | "cardText"
  | "cardText1"
  | "semiBoldText11Grey1"
  | "semiBoldText11White"
  | "semiBoldText11Primary"
  | "semiBoldText11Black"
  | "semiBoldText11Red"
  | "mediumText"
  | "mediumText9Grey1"
  | "mediumText10"
  | "mediumText11DotColor"
  | "mediumText11Grey"
  | "mediumText11"
  | "mediumText10Grey"
  | "mediumText12Orange"
  | "mediumTextBlack"
  | "mediumText12Primary"
  | "mediumTextDotColor"
  | "mediumText12Red"
  | "mediumText12Green"
  | "mediumText12Grey1"
  | "mediumText11Green"
  | "boldText16White"
  | "boldText16Primary"
  | "mediumText9Red"
  | "mediumText9DotColor"
  | "mediumText12Black"
  | "mediumText10LightGreen"
  | "boldTextBlack"
  | "boldText14Black"
  | "boldText10White"
  | "boldText12Black"
  | "boldText20Black"
  | "lightText10Black"
  | "mediumText10Black"
  | "semiBoldText27White"
  | "lightText8Black"
  | "regularText10Red"
  | "regularText10Black"
  | "regularText10White"
  | "regularText10DotColor"
  | "regularText15Orange"
  | "regularText10Grey1"
  | "regularText10Black1"
  | "mediumText14DotColor"
  | "mediumText10DotColor"
  | "mediumText14Orange"
  | "secondaryMediumText12Primary"
  | "semiBoldText15Black"
  | "semiBoldText15White"
  | "semiBoldText10DotColor"
  | "mediumText16Black"
  | "mediumText9Primary"
  | "semiBoldMediumText10Black"
  | "mediumText14White"
  | "textSemiBoldMedium"
  | "mediumText9White"
  | "mediumText15Black"
  | "mediumText15Primary"
  | "mediumText10Orange"
  | "mediumText11Primary"
  | "cardText1Gray"
  | "semiBoldText8Black"
  | "semiBoldText12Black"
  | "semiBoldText12Red"
  | "semiBoldText12Grey1"
  | "semiBoldText12Primary"
  | "mediumText15DotColor"
  | "mediumText11White"
  | "mediumText10Gray"
  | "mediumText19Orange"
  | "semiBoldText20Black"
  | "regularText11DotColor"
  | "regularText14DotColor"
  | "regularText14Black"
  | "regularText14Primary"
  | "regularText12DotColor"
  | "regularText12Black"
  | "regularText12White"
  | "regularText8White"
  | "regularText13Black"
  | "mediumText10Primary"
  | "mediumText13Primary"
  | "mediumText10White"
  | "mediumText12White"
  | "mediumText13Grey1"
  | "mediumText12DotColor"
  | "textSmallSemiBoldGray"
  | "mediumText9Red"
  | "semiBoldText13Primary"
  | "textSemiBold13DotColor"
  | "semiBoldText10Orange"
  | "semiBoldText10White"
  | "regularText11Black"
  | "textSemiBold13HeaderBackGroundColor"
  | "semiBoldText17Black"
  | "semiBoldText22Black"
  | "semiBoldText9Primary"
  | "semiBoldText10Primary"
  | "semiBoldText9Grey1"
  | "semiBoldText13Black"
  | "cardTextPrimary"
  | "mediumText14Primary"
  | "mediumText9"
  | "bold15Black"
  | "boldText11DotColor"
  | "mediumText9Orange"
  | "mediumText11Orange"
  | "semiBoldText12White"
  | "semiBoldText11DotColor";

export type InputVariants = "mediumText12Black" | "semiBoldText11Black";

type VariantProps = {
  text: {
    [key in TextVariants]: TextStyle;
  };
  input: {
    [key in InputVariants]: TextStyle;
  };
  //   button: {
  //     [key in ButtonVariants]: ViewStyle;
  //   };
};

export const variants: VariantProps = {
  text: {
    heading: {
      fontSize: fontSizes.xl,
      fontWeight: "bold",
    },
    textLarge: { fontSize: fontSizes.lg },
    textLargeBoldWhite: {
      fontSize: fontSizes.lg,
      fontWeight: "bold",
      color: colors.white,
    },
    textLargeBold: {
      fontSize: fontSizes.lg,
      fontWeight: "800",
    },
    textLargeSemiBold: {
      fontSize: fontSizes.lg,
      fontWeight: "600",
      color: newDesignColors.black,
      fontFamily: fonts.secondary_semi_bold,
    },
    textMediumSemiBold: {
      fontWeight: "600",
      fontSize: fontSizes.md,
      color: newDesignColors.black,
      fontFamily: fonts.secondary_semi_bold,
    },
    textMediumSemiBoldWhite: {
      fontWeight: "600",
      color: colors.white,
      fontSize: fontSizes.md,
      fontFamily: fonts.secondary_semi_bold,
    },
    textSmallSemiBoldWhite: {
      fontWeight: "600",
      fontSize: fontSizes.sm,
      color: colors.white,
      fontFamily: fonts.secondary_semi_bold,
    },
    textSmallSemiBoldGray: {
      fontWeight: "600",
      fontSize: fontSizes.sm,
      color: newDesignColors.dotColor,
      fontFamily: fonts.secondary_semi_bold,
    },
    textSmallSemiBold: {
      fontWeight: "600",
      fontSize: fontSizes.sm,
      color: newDesignColors.black,
      fontFamily: fonts.secondary_semi_bold,
    },
    textSmallBold: {
      fontWeight: "800",
      fontSize: fontSizes.sm,
      color: newDesignColors.black,
    },
    textLargeSemiBoldPrimary: {
      fontWeight: "600",
      fontSize: fontSizes.lg,
      color: colors.primaryColor1,
      fontFamily: fonts.secondary_semi_bold,
    },
    textMediumSemiBoldPrimary: {
      fontWeight: "600",
      fontSize: fontSizes.md,
      color: colors.primaryColor1,
      fontFamily: fonts.secondary_semi_bold,
    },
    textSmallSemiBoldPrimary: {
      fontWeight: "500",
      fontSize: fontSizes.sm,
      color: colors.primaryColor1,
      fontFamily: fonts.secondary_medium,
    },
    mediumText14Grey1: {
      fontWeight: "500",
      fontSize: fontSizes.sm,
      color: newDesignColors.grey1,
      fontFamily: fonts.secondary_medium,
    },
    headingWhite: {
      fontSize: fontSizes.xl,
      fontWeight: "bold",
      color: colors.white,
    },
    textSmallGray: {
      fontSize: fontSizes.sm,
      color: colors.coolGray700,
    },
    headerText: {
      fontWeight: "600",
      fontSize: fontSizes.md,
      color: newDesignColors.white,
      fontFamily: fonts.secondary_semi_bold,
    },
    cardText: {
      fontWeight: "600",
      fontSize: fontSizes[13],
      color: newDesignColors.black,
      fontFamily: fonts.secondary_semi_bold,
    },
    semiBoldText13Primary: {
      fontWeight: "600",
      fontSize: fontSizes[13],
      color: newDesignColors.primaryColor,
      fontFamily: fonts.secondary_semi_bold,
    },
    semiBoldText13Black: {
      fontWeight: "600",
      fontSize: fontSizes[13],
      color: newDesignColors.black,
      fontFamily: fonts.secondary_semi_bold,
    },
    textSemiBoldMedium: {
      fontWeight: "500",
      fontSize: fontSizes[13],
      color: newDesignColors.black,
      fontFamily: fonts.secondary_medium,
    },
    textSemiBold13DotColor: {
      fontWeight: "500",
      fontSize: fontSizes[13],
      color: newDesignColors.dotColor,
      fontFamily: fonts.secondary_medium,
    },
    textSemiBold13HeaderBackGroundColor: {
      fontWeight: "500",
      fontSize: fontSizes[13],
      fontFamily: fonts.secondary_medium,
      color: newDesignColors.primaryColor,
    },
    cardText1: {
      fontWeight: "600",
      fontSize: fontSizes[11],
      color: newDesignColors.black,
      fontFamily: fonts.secondary_semi_bold,
    },
    semiBoldText11Grey1: {
      fontWeight: "600",
      fontSize: fontSizes[11],
      color: newDesignColors.grey1,
      fontFamily: fonts.secondary_semi_bold,
    },
    semiBoldText11White: {
      fontWeight: "600",
      fontSize: fontSizes[11],
      color: newDesignColors.white,
      fontFamily: fonts.secondary_semi_bold,
    },
    semiBoldText11Primary: {
      fontWeight: "600",
      fontSize: fontSizes[11],
      color: newDesignColors.primaryColor,
      fontFamily: fonts.secondary_semi_bold,
    },
    semiBoldText11Black: {
      fontWeight: "600",
      fontSize: fontSizes[11],
      color: newDesignColors.black,
      fontFamily: fonts.secondary_semi_bold,
    },
    semiBoldText11Red: {
      fontWeight: "600",
      fontSize: fontSizes[11],
      color: newDesignColors.red,
      fontFamily: fonts.secondary_semi_bold,
    },
    cardTextPrimary: {
      fontWeight: "600",
      fontSize: fontSizes[11],
      color: newDesignColors.primaryColor,
      fontFamily: fonts.secondary_semi_bold,
    },
    cardText1Gray: {
      fontWeight: "600",
      fontSize: fontSizes[11],
      color: newDesignColors.grey,
      fontFamily: fonts.secondary_semi_bold,
    },
    mediumText: {
      fontWeight: "500",
      fontSize: fontSizes[9],
      color: newDesignColors.grey,
      fontFamily: fonts.secondary_medium,
    },
    mediumText9Grey1: {
      fontWeight: "500",
      fontSize: fontSizes[9],
      color: newDesignColors.grey1,
      fontFamily: fonts.secondary_medium,
    },
    mediumText9Orange: {
      fontWeight: "600",
      fontSize: fontSizes[9],
      color: newDesignColors.orange,
      fontFamily: fonts.secondary_semi_bold,
    },
    mediumText11Orange: {
      fontWeight: "600",
      fontSize: fontSizes[11],
      color: newDesignColors.orange,
      fontFamily: fonts.secondary_semi_bold,
    },
    mediumText9Primary: {
      fontWeight: "600",
      fontSize: fontSizes[9],
      color: newDesignColors.primaryColor,
      fontFamily: fonts.secondary_semi_bold,
    },
    mediumText9: {
      fontWeight: "600",
      fontSize: fontSizes[9],
      color: newDesignColors.black,
      fontFamily: fonts.secondary_semi_bold,
    },
    mediumText9DotColor: {
      fontWeight: "600",
      fontSize: fontSizes[9],
      color: newDesignColors.dotColor,
      fontFamily: fonts.secondary_semi_bold,
    },
    mediumText9White: {
      fontWeight: "600",
      fontSize: fontSizes[9],
      color: newDesignColors.white,
      fontFamily: fonts.secondary_semi_bold,
    },
    mediumText10Grey: {
      fontWeight: "500",
      fontSize: fontSizes["2xs"],
      color: newDesignColors.grey,
      fontFamily: fonts.secondary_medium,
    },
    mediumText10LightGreen: {
      fontWeight: "500",
      fontSize: fontSizes["2xs"],
      color: newDesignColors.lightGreen,
      fontFamily: fonts.secondary_medium,
    },
    mediumText10: {
      fontWeight: "600",
      fontSize: fontSizes["2xs"],
      fontFamily: fonts.secondary_semi_bold,
      color: newDesignColors.primaryColor,
    },
    semiBoldText10Orange: {
      fontWeight: "600",
      fontSize: fontSizes["2xs"],
      fontFamily: fonts.secondary_semi_bold,
      color: newDesignColors.orange,
    },
    semiBoldText10White: {
      fontWeight: "600",
      fontSize: fontSizes["2xs"],
      fontFamily: fonts.secondary_semi_bold,
      color: newDesignColors.white,
    },
    semiBoldText10DotColor: {
      fontWeight: "600",
      fontSize: fontSizes["2xs"],
      color: newDesignColors.dotColor,
      fontFamily: fonts.secondary_semi_bold,
    },
    semiBoldMediumText10Black: {
      fontWeight: "600",
      fontSize: fontSizes["2xs"],
      color: newDesignColors.black,
      fontFamily: fonts.secondary_semi_bold,
    },
    mediumText10Black: {
      fontWeight: "500",
      fontSize: fontSizes["2xs"],
      color: newDesignColors.black,
      fontFamily: fonts.secondary_medium,
    },
    semiBoldText27White: {
      fontWeight: "600",
      fontSize: fontSizes[27],
      color: newDesignColors.white,
      fontFamily: fonts.secondary_semi_bold,
    },
    mediumText10Orange: {
      fontWeight: "500",
      fontSize: fontSizes["2xs"],
      fontFamily: fonts.secondary_medium,
      color: newDesignColors.orange,
    },
    mediumText11Primary: {
      fontWeight: "500",
      fontSize: fontSizes[11],
      fontFamily: fonts.secondary_medium,
      color: newDesignColors.primaryColor,
    },
    lightText10Black: {
      fontWeight: "300",
      fontSize: fontSizes["2xs"],
      color: newDesignColors.black,
      fontFamily: fonts.secondary_light,
    },
    lightText8Black: {
      fontWeight: "300",
      fontSize: fontSizes[8],
      color: newDesignColors.black,
      fontFamily: fonts.secondary_light,
    },
    semiBoldText8Black: {
      fontWeight: "600",
      fontSize: fontSizes[8],
      color: newDesignColors.black,
      fontFamily: fonts.secondary_semi_bold,
    },
    mediumText10DotColor: {
      fontWeight: "500",
      fontSize: fontSizes["2xs"],
      color: newDesignColors.dotColor,
      fontFamily: fonts.secondary_medium,
    },
    mediumText10Gray: {
      fontWeight: "500",
      fontSize: fontSizes["2xs"],
      color: newDesignColors.grey,
      fontFamily: fonts.secondary_medium,
    },
    mediumText10White: {
      fontWeight: "500",
      fontSize: fontSizes["2xs"],
      color: newDesignColors.white,
      fontFamily: fonts.secondary_medium,
    },
    mediumText12White: {
      fontWeight: "500",
      fontSize: fontSizes.xs,
      color: newDesignColors.white,
      fontFamily: fonts.secondary_medium,
    },
    mediumText13Grey1: {
      fontWeight: "500",
      fontSize: fontSizes[13],
      color: newDesignColors.grey1,
      fontFamily: fonts.secondary_medium,
    },
    mediumText10Primary: {
      fontWeight: "500",
      fontSize: fontSizes["2xs"],
      fontFamily: fonts.secondary_medium,
      color: newDesignColors.primaryColor,
    },
    mediumText13Primary: {
      fontWeight: "500",
      fontSize: fontSizes[13],
      fontFamily: fonts.secondary_medium,
      color: newDesignColors.primaryColor,
    },
    mediumText11: {
      fontWeight: "500",
      fontSize: fontSizes[11],
      color: newDesignColors.black,
      fontFamily: fonts.secondary_medium,
    },
    semiBoldText12Black: {
      fontWeight: "600",
      fontSize: fontSizes.xs,
      color: newDesignColors.black,
      fontFamily: fonts.secondary_semi_bold,
    },
    semiBoldText12Red: {
      fontWeight: "600",
      fontSize: fontSizes.xs,
      color: newDesignColors.red,
      fontFamily: fonts.secondary_semi_bold,
    },
    semiBoldText12Grey1: {
      fontWeight: "600",
      fontSize: fontSizes.xs,
      color: newDesignColors.grey1,
      fontFamily: fonts.secondary_semi_bold,
    },
    semiBoldText12Primary: {
      fontWeight: "600",
      fontSize: fontSizes.xs,
      color: newDesignColors.primaryColor,
      fontFamily: fonts.secondary_semi_bold,
    },
    mediumText12Orange: {
      fontWeight: "600",
      fontSize: fontSizes.xs,
      color: newDesignColors.orange,
      fontFamily: fonts.secondary_semi_bold,
    },
    mediumText12Primary: {
      fontWeight: "600",
      fontSize: fontSizes.xs,
      color: newDesignColors.primaryColor,
      fontFamily: fonts.secondary_semi_bold,
    },
    regularText11DotColor: {
      lineHeight: 20,
      fontWeight: "400",
      fontSize: fontSizes[11],
      color: newDesignColors.dotColor,
      fontFamily: fonts.secondary_regular,
    },
    regularText11Black: {
      fontWeight: "400",
      fontSize: fontSizes[11],
      color: newDesignColors.black,
      fontFamily: fonts.secondary_regular,
    },
    regularText14DotColor: {
      fontWeight: "400",
      fontSize: fontSizes.sm,
      color: newDesignColors.dotColor,
      fontFamily: fonts.secondary_regular,
    },
    regularText14Black: {
      fontWeight: "400",
      fontSize: fontSizes.sm,
      color: newDesignColors.black,
      fontFamily: fonts.secondary_regular,
    },
    regularText14Primary: {
      fontWeight: "400",
      fontSize: fontSizes.sm,
      color: newDesignColors.primaryColor,
      fontFamily: fonts.secondary_regular,
    },
    regularText12White: {
      fontWeight: "400",
      fontSize: fontSizes.xs,
      color: newDesignColors.white,
      fontFamily: fonts.secondary_regular,
    },
    regularText8White: {
      fontWeight: "400",
      fontSize: fontSizes[8],
      color: newDesignColors.white,
      fontFamily: fonts.secondary_regular,
    },
    regularText12DotColor: {
      lineHeight: 19,
      fontWeight: "400",
      fontSize: fontSizes.xs,
      color: newDesignColors.dotColor,
      fontFamily: fonts.secondary_regular,
    },
    regularText12Black: {
      lineHeight: 15,
      fontWeight: "400",
      fontSize: fontSizes.xs,
      color: newDesignColors.black,
      fontFamily: fonts.secondary_regular,
    },
    regularText13Black: {
      fontWeight: "400",
      fontSize: fontSizes[13],
      color: newDesignColors.black,
      fontFamily: fonts.secondary_regular,
    },
    regularText10Red: {
      fontWeight: "400",
      fontSize: fontSizes["2xs"],
      color: newDesignColors.red,
      fontFamily: fonts.secondary_regular,
    },
    regularText10Black: {
      fontWeight: "400",
      fontSize: fontSizes["2xs"],
      color: newDesignColors.black,
      fontFamily: fonts.secondary_regular,
    },
    regularText10White: {
      fontWeight: "400",
      fontSize: fontSizes["2xs"],
      color: newDesignColors.white,
      fontFamily: fonts.secondary_regular,
    },
    regularText10DotColor: {
      fontWeight: "400",
      fontSize: fontSizes["2xs"],
      color: newDesignColors.dotColor,
      fontFamily: fonts.secondary_regular,
    },
    regularText15Orange: {
      fontWeight: "400",
      fontSize: fontSizes[15],
      color: newDesignColors.orange,
      fontFamily: fonts.secondary_regular,
    },
    regularText10Grey1: {
      fontWeight: "400",
      fontSize: fontSizes["2xs"],
      color: newDesignColors.grey1,
      fontFamily: fonts.secondary_regular,
    },
    regularText10Black1: {
      fontWeight: "400",
      fontSize: fontSizes["2xs"],
      color: newDesignColors.black1,
      fontFamily: fonts.secondary_regular,
    },
    mediumText14Orange: {
      fontWeight: "600",
      fontSize: fontSizes.sm,
      color: newDesignColors.orange,
      fontFamily: fonts.secondary_semi_bold,
    },
    mediumTextBlack: {
      fontWeight: "500",
      fontSize: fontSizes.xs,
      color: newDesignColors.black,
      fontFamily: fonts.secondary_medium,
    },
    secondaryMediumText12Primary: {
      fontWeight: "500",
      fontSize: fontSizes.xs,
      fontFamily: fonts.secondary_medium,
      color: newDesignColors.primaryColor,
    },
    mediumText12DotColor: {
      fontWeight: "500",
      fontSize: fontSizes.xs,
      color: newDesignColors.dotColor,
      fontFamily: fonts.secondary_medium,
    },
    mediumText11DotColor: {
      fontWeight: "500",
      fontSize: fontSizes[11],
      color: newDesignColors.dotColor,
      fontFamily: fonts.secondary_medium,
    },
    mediumText11Grey: {
      fontWeight: "500",
      fontSize: fontSizes[11],
      color: newDesignColors.grey,
      fontFamily: fonts.secondary_medium,
    },
    mediumTextDotColor: {
      fontWeight: "500",
      fontSize: fontSizes.xs,
      color: newDesignColors.dotColor,
      fontFamily: fonts.secondary_medium,
    },
    mediumText12Red: {
      fontWeight: "600",
      fontSize: fontSizes.xs,
      color: newDesignColors.red,
      fontFamily: fonts.secondary_semi_bold,
    },
    semiBoldText17Black: {
      fontWeight: "600",
      fontSize: fontSizes[17],
      color: newDesignColors.black,
      fontFamily: fonts.secondary_semi_bold,
    },
    semiBoldText22Black: {
      fontWeight: "600",
      fontSize: fontSizes[22],
      color: newDesignColors.black,
      fontFamily: fonts.secondary_semi_bold,
    },
    semiBoldText9Grey1: {
      fontWeight: "600",
      fontSize: fontSizes[9],
      color: newDesignColors.grey1,
      fontFamily: fonts.secondary_semi_bold,
    },
    semiBoldText9Primary: {
      fontWeight: "600",
      fontSize: fontSizes[9],
      color: newDesignColors.primaryColor,
      fontFamily: fonts.secondary_semi_bold,
    },
    semiBoldText10Primary: {
      fontWeight: "600",
      fontSize: fontSizes["2xs"],
      color: newDesignColors.primaryColor,
      fontFamily: fonts.secondary_semi_bold,
    },
    mediumText12Green: {
      fontWeight: "600",
      fontSize: fontSizes.xs,
      color: newDesignColors.lightGreen,
      fontFamily: fonts.secondary_semi_bold,
    },
    mediumText12Grey1: {
      fontWeight: "600",
      fontSize: fontSizes.xs,
      color: newDesignColors.grey1,
      fontFamily: fonts.secondary_semi_bold,
    },
    mediumText12Grey2: {
      fontWeight: "500",
      fontSize: fontSizes.xs,
      color: newDesignColors.grey2,
      fontFamily: fonts.secondary_medium,
    },
    mediumText11Green: {
      fontWeight: "600",
      fontSize: fontSizes[11],
      color: newDesignColors.lightGreen,
      fontFamily: fonts.secondary_semi_bold,
    },
    mediumText12Black: {
      fontWeight: "600",
      fontSize: fontSizes.xs,
      color: newDesignColors.black,
      fontFamily: fonts.secondary_semi_bold,
    },
    semiBoldText15Black: {
      fontWeight: "600",
      fontSize: fontSizes[15],
      color: newDesignColors.black,
      fontFamily: fonts.secondary_semi_bold,
    },
    semiBoldText15White: {
      fontWeight: "600",
      fontSize: fontSizes[15],
      color: newDesignColors.white,
      fontFamily: fonts.secondary_semi_bold,
    },
    semiBoldText12White: {
      fontWeight: "600",
      fontSize: fontSizes.xs,
      color: newDesignColors.white,
      fontFamily: fonts.secondary_semi_bold,
    },
    mediumText11White: {
      fontWeight: "500",
      fontSize: fontSizes[11],
      color: newDesignColors.white,
      fontFamily: fonts.secondary_medium,
    },
    mediumText15DotColor: {
      fontWeight: "500",
      fontSize: fontSizes[15],
      color: newDesignColors.dotColor,
      fontFamily: fonts.secondary_medium,
    },
    mediumText15Black: {
      fontWeight: "500",
      fontSize: fontSizes[15],
      color: newDesignColors.black,
      fontFamily: fonts.secondary_medium,
    },
    mediumText15Primary: {
      fontWeight: "500",
      fontSize: fontSizes[15],
      color: newDesignColors.primaryColor,
      fontFamily: fonts.secondary_medium,
    },
    mediumText14White: {
      fontWeight: "600",
      fontSize: fontSizes.sm,
      color: newDesignColors.white,
      fontFamily: fonts.secondary_semi_bold,
    },
    mediumText14DotColor: {
      fontWeight: "600",
      fontSize: fontSizes.sm,
      color: newDesignColors.dotColor,
      fontFamily: fonts.secondary_semi_bold,
    },
    mediumText19Orange: {
      fontWeight: "600",
      fontSize: fontSizes[19],
      color: newDesignColors.orange,
      fontFamily: fonts.secondary_semi_bold,
    },
    semiBoldText20Black: {
      fontWeight: "600",
      fontSize: fontSizes.xl,
      color: newDesignColors.black,
      fontFamily: fonts.secondary_semi_bold,
    },
    boldText14Black: {
      fontWeight: "700",
      fontSize: fontSizes.sm,
      color: newDesignColors.black,
      fontFamily: fonts.secondary_bold,
    },
    boldText10White: {
      fontWeight: "700",
      fontSize: fontSizes["2xs"],
      color: newDesignColors.white,
      fontFamily: fonts.secondary_bold,
    },
    boldTextBlack: {
      fontWeight: "700",
      fontSize: fontSizes.md,
      color: newDesignColors.black,
      fontFamily: fonts.secondary_bold,
    },
    boldText16White: {
      fontWeight: "700",
      fontSize: fontSizes.md,
      color: newDesignColors.white,
      fontFamily: fonts.secondary_bold,
    },
    boldText16Primary: {
      fontWeight: "700",
      fontSize: fontSizes.md,
      color: newDesignColors.primaryColor,
      fontFamily: fonts.secondary_bold,
    },
    boldText12Black: {
      fontWeight: "700",
      fontSize: fontSizes.xs,
      color: newDesignColors.black,
      fontFamily: fonts.secondary_bold,
    },
    boldText20Black: {
      fontWeight: "700",
      fontSize: fontSizes.xl,
      color: newDesignColors.black,
      fontFamily: fonts.secondary_bold,
    },
    bold15Black: {
      fontWeight: "700",
      fontSize: fontSizes[15],
      color: newDesignColors.black,
      fontFamily: fonts.secondary_bold,
    },
    boldText11DotColor: {
      fontWeight: "700",
      fontSize: fontSizes[11],
      color: newDesignColors.dotColor,
      fontFamily: fonts.secondary_bold,
    },
    mediumText16Black: {
      fontWeight: "500",
      fontSize: fontSizes.md,
      color: newDesignColors.black,
      fontFamily: fonts.secondary_medium,
    },
    mediumText9Red: {
      fontSize: fontSizes[9],
      fontWeight: "500",
      color: newDesignColors.red,
      fontFamily: fonts.secondary_medium,
    },
    mediumText14Black: {
      fontWeight: "500",
      fontSize: fontSizes.sm,
      color: newDesignColors.black,
      fontFamily: fonts.secondary_medium,
    },
    mediumText14DeleteButtonColor: {
      fontWeight: "500",
      fontSize: fontSizes.sm,
      color: newDesignColors.deleteButtonColor,
      fontFamily: fonts.secondary_medium,
    },
    mediumText14Primary: {
      fontWeight: "600",
      fontSize: fontSizes.sm,
      color: newDesignColors.primaryColor,
      fontFamily: fonts.secondary_semi_bold,
    },
    semiBoldText11DotColor: {
      fontWeight: "600",
      fontSize: fontSizes[11],
      color: newDesignColors.dotColor,
      fontFamily: fonts.secondary_semi_bold,
    },
    defaultText: { fontSize: fontSizes.md },
  },
  input: {
    mediumText12Black: {
      fontWeight: "600",
      fontSize: fontSizes.xs,
      color: newDesignColors.black,
      fontFamily: fonts.secondary_semi_bold,
    },
    semiBoldText11Black: {
      fontWeight: "600",
      fontSize: fontSizes[11],
      color: newDesignColors.black,
      fontFamily: fonts.secondary_semi_bold,
    },
  },
  //   button: {},
};
