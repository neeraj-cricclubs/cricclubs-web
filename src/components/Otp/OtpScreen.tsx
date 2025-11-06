import {VStack} from '@gluestack-ui/themed';
import React, {useEffect, useRef, useState} from 'react';
import {TextInput, ViewStyle} from 'react-native';
import {OtpFields} from '.';
import {newDesignColors} from '../../styles/colors';
import {isNumber} from '../../utils/common';

interface OtpScreenProps {
  otp?: string;
  setOtp: (value: string) => void;
  containerStyle?: ViewStyle;
}

export const OtpScreen = ({otp, setOtp, containerStyle}: OtpScreenProps) => {
  const [textChange, setTextChange] = useState(otp ?? '');
  const inputRef = useRef();

  return (
    <VStack
      mb={20}
      h={50}
      backgroundColor={newDesignColors.white}
      style={containerStyle}>
      <TextInput
        autoFocus
        ref={inputRef}
        value={textChange}
        autoComplete="sms-otp"
        keyboardType="number-pad"
        textContentType="oneTimeCode"
        style={{
          height: 1,
          width: 1,
          margin: 0,
          padding: 0,
          opacity: 0,
          backgroundColor: 'red',
          color: 'white',
        }}
        onChangeText={e => {
          isNumber(e?.charAt(e?.length - 1)) &&
            e?.length < 7 &&
            (setTextChange(e.trim()), setOtp(e.trim()));
        }}
      />

      <VStack pb={20} flex={1}>
        <OtpFields
          text={textChange}
          onPress={() => {
            inputRef.current.blur();
            inputRef.current.focus();
          }}
        />
      </VStack>
    </VStack>
  );
};
