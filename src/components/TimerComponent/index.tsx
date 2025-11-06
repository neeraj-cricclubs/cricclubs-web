import React, { useEffect, useState, useRef } from "react";
import { HStack, Text, Image } from "@gluestack-ui/themed";

interface TimerComponentProps {
  durationInMinutes?: number;
  onTimeUp?: () => void;
}

export const TimerComponent: React.FC<TimerComponentProps> = ({
  durationInMinutes = 10,
  onTimeUp,
}) => {
  const [timer, setTimer] = useState(durationInMinutes * 60);
  const intervalRef = useRef<NodeJS.Timeout | null>(null);

  // Reset the timer when duration changes
  useEffect(() => {
    setTimer(durationInMinutes * 60);
  }, [durationInMinutes]);

  // Start timer countdown
  useEffect(() => {
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
    }

    intervalRef.current = setInterval(() => {
      setTimer((prev) => {
        if (prev <= 1) {
          clearInterval(intervalRef.current!);
          onTimeUp?.();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, [onTimeUp]);

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${String(secs).padStart(2, "0")}`;
  };

  return (
    <HStack
      gap={5}
      right={13}
      bottom={10}
      position="absolute"
      alignItems="center"
    >
      <Image
        style={{ width: 24, height: 24 }}
        source={require("../../../assets/icons/timer.png")}
        alt="Timer Icon"
      />
      <Text variant="mediumText12White">{formatTime(timer)}</Text>
    </HStack>
  );
};
