import { Pressable, VStack } from "@gluestack-ui/themed";
import React, { useEffect, useRef, useState } from "react";
import { Animated, Easing, Platform, StyleSheet } from "react-native";

interface FlipCoinTeamProps {
  label: string;
  value: number;
}

interface FlipCoinProps {
  teams: FlipCoinTeamProps[];
  getTossWinner?: (winner: FlipCoinTeamProps) => void;
}

export const FlipCoin = ({ teams, getTossWinner }: FlipCoinProps) => {
  const animatedValue = useRef(new Animated.Value(0)).current;
  const [side, setSide] = useState<string | undefined>(teams[0].label);
  const [initialRender, setInitialRender] = useState(true);
  const timeout = useRef<any>();

  const flipCoinHandler = () => {
    setInitialRender(false);
    /** Reset the animation value*/
    animatedValue.setValue(0);
    setSide(undefined);
    const flipDuration = 250;

    clearTimeout(timeout.current);

    timeout.current = setTimeout(() => {
      const isheadsOpacity = Math.random() < 0.5;
      const winner = isheadsOpacity ? teams[0] : teams[1];
      setSide(winner.label);
      getTossWinner?.(winner);
    }, 2500);

    /** Start the animation */
    Animated.loop(
      Animated.timing(animatedValue, {
        toValue: 1,
        duration: flipDuration,
        easing: Easing.linear, // Use linear easing for consistent speed
        useNativeDriver: Platform.OS !== "web",
      }),
      { iterations: 10 }
    ).start();
  };

  // Interpolate the animation value to rotate the coin
  const rotateY = animatedValue.interpolate({
    inputRange: [0, 0.25, 0.5, 0.75, 1],
    outputRange: ["0deg", "90deg", "180deg", "270deg", "360deg"],
  });

  const headsOpacity = animatedValue.interpolate({
    inputRange: [0, 0.25, 0.3, 0.5, 0.71, 0.75, 1],
    outputRange: [1, 1, 0, 0, 0, 1, 1],
  });

  const tailsOpacity = animatedValue.interpolate({
    inputRange: [0, 0.25, 0.5, 0.71, 0.75, 1],
    outputRange: [0, 0, 1, 0, 0, 0],
  });

  useEffect(() => {
    return () => clearTimeout(timeout.current);
  }, []);

  return (
    <VStack style={styles.container}>
      <Animated.View style={{ transform: [{ rotateY }] }}>
        <Pressable style={styles.coin} onPress={flipCoinHandler}>
          <Animated.Text
            style={{
              opacity: headsOpacity,
              fontSize: 20,
              fontWeight: "bold",
              flexShrink: 1,
            }}
            numberOfLines={2}
          >
            {initialRender ? "Toss" : side ?? teams[0].label}
          </Animated.Text>
          <Animated.Text
            style={{
              opacity: tailsOpacity,
              fontSize: 20,
              fontWeight: "bold",
              transform: [{ rotateY: "180deg" }],
              marginTop: -30,
            }}
            numberOfLines={2}
          >
            {teams[1].label}
          </Animated.Text>
        </Pressable>
      </Animated.View>
    </VStack>
  );
};

const styles = StyleSheet.create({
  container: {
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
  },
  coin: {
    height: 120,
    width: 120,
    backgroundColor: "lightgray",
    borderRadius: 100,
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
  },
});
