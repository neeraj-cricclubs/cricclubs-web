import {useEffect} from 'react';
import {BackHandler} from 'react-native';

type CustomFunction = () => void;

export const useCustomBackHandler = (customFunction?: CustomFunction) => {
  useEffect(() => {
    const backAction = () => {
      customFunction();

      return true;
    };

    const backHandler = BackHandler.addEventListener(
      'hardwareBackPress',
      backAction,
    );

    return () => backHandler.remove();
  }, [customFunction]);
};
