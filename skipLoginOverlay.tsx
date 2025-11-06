import React, { useEffect, useState } from "react";
import { View, Text, Image, TouchableOpacity, Platform } from "react-native";
import { useSelector } from "react-redux";
import { getSkipLogin } from "./src/store/selector";
import { setSkipLoginInStore } from "./src/store/slices/LoginSlice";
import { dispatch } from "./src/store/store";
import CustomButton from "./src/components/CustomButton";
import { selectIsScreenReady } from "./src/store/slices/AppSlice";

export const SkipLoginOverlay = () => {
  const skipLogin = useSelector(getSkipLogin);
  const [visible, setVisible] = useState(false);
  const isScreenReady = useSelector(selectIsScreenReady);

  // useEffect(() => {
  //   if (skipLogin) {
  //     const showTimer = setTimeout(() => setVisible(true), 10000);
  //     return () => clearTimeout(showTimer);
  //   } else {
  //     setVisible(false);
  //   }
  // }, [skipLogin, isScreenReady]);

  useEffect(() => {
    if (skipLogin && isScreenReady) {
      const showTimer = setTimeout(() => setVisible(true), 10000);
      return () => clearTimeout(showTimer);
    } else {
      setVisible(false);
    }
  }, [skipLogin, isScreenReady]);

  if (!visible) return null;

  return (
    <View
      style={{
        justifyContent: "center",
        alignItems: "center",
        backgroundColor: "rgba(0,0,0,0.6)",
      }}
    >
      {/* Close (X) */}
      <TouchableOpacity
        onPress={() => setVisible(false)}
        style={{
          position: "absolute",
          top: 60,
          right: 20,
          backgroundColor: "rgba(255,255,255,0.25)",
          borderRadius: 50,
          //   padding: 8,
          height: 40,
          width: 40,
          justifyContent: "center",
          alignItems: "center",
          zIndex: 200,
        }}
      >
        <Text
          style={{
            color: "#fff",
            fontSize: 20,
            fontWeight: "bold",
          }}
        >
          ×
        </Text>
      </TouchableOpacity>

      {/* Image */}
      <Image
        source={require("./assets/default/cc-promo.png")}
        // style={{
        //   Platform.OS === "web" ? { width: 400, height: 300 } : {},
        //   // width: "100%",
        //   // height: "100%",
        // }}
        style={Platform.OS === "web" ? {} : { width: 300, height: 200 }}
        resizeMode="contain"
      />

      {/* Button */}
      <CustomButton
        title={"Login / Signup"}
        onPress={() => {
          setVisible(false);
          dispatch(setSkipLoginInStore(false));
        }}
        textVariant="boldText16White"
        pressableStyle={{
          paddingVertical: 16,
          position: "absolute",
          bottom: 16,
          width: "90%",
        }}
      />
    </View>
  );
};
