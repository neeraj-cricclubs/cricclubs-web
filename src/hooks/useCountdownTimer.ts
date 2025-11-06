import {useEffect, useState, useRef} from 'react';
import {useSelector} from 'react-redux';
import {getBackgroundMillis, getForegroundMillis} from '../store/selector';
import {
  setAppEnteringBackgroundMillis,
  setAppEnteringForegroundMillis,
} from '../store/slices/LoginSlice';
import {dispatch} from '../store/store';

export const useCountdownTimer = (initialTime = 60) => {
  const [timer, setTimer] = useState(initialTime);
  const [showResendOtpButton, setShowResendOtpButton] = useState(false);

  const foregroundMillis = useSelector(getForegroundMillis);
  const backgroundMillis = useSelector(getBackgroundMillis);

  const intervalRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    if (intervalRef.current) return;

    intervalRef.current = setInterval(() => {
      setTimer(prev => {
        if (prev <= 1) {
          clearInterval(intervalRef.current!);
          intervalRef.current = null;
          setShowResendOtpButton(true);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
      intervalRef.current = null;
    };
  }, []);

  useEffect(() => {
    if (!foregroundMillis || !backgroundMillis) return;

    const diffMs = foregroundMillis - backgroundMillis;

    if (diffMs <= 1000) return;

    const diffSec = Math.floor(diffMs / 1000);

    setTimer(prev => {
      const newTime = Math.max(prev - diffSec, 0);
      if (newTime === 0) setShowResendOtpButton(true);
      return newTime;
    });

    dispatch(setAppEnteringBackgroundMillis(0));
    dispatch(setAppEnteringForegroundMillis(0));
  }, [foregroundMillis, backgroundMillis]);

  const resetTimer = () => {
    setTimer(initialTime);
    setShowResendOtpButton(false);

    if (intervalRef.current) clearInterval(intervalRef.current);
    intervalRef.current = setInterval(() => {
      setTimer(prev => {
        if (prev <= 1) {
          clearInterval(intervalRef.current!);
          intervalRef.current = null;
          setShowResendOtpButton(true);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
  };

  return { timer, showResendOtpButton, resetTimer };
};
