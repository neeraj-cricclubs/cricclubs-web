import {useIsFocused} from '@react-navigation/native';
import React, {ReactNode} from 'react';
import {ConditionalRender} from '../ConditionalRender';
import LoaderComponent from '../LoaderComponent';

export const RenderFocusedComponent = ({children}: {children: ReactNode}) => {
  const isFocused = useIsFocused();

  return (
    <ConditionalRender
      condition={isFocused}
      ifTrue={children}
      ifFalse={<LoaderComponent />}
    />
  );
};
