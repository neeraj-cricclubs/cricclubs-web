import {ReactNode} from 'react';

interface ConditionalRenderProps {
  condition: boolean;
  ifTrue: ReactNode;
  ifFalse: ReactNode;
}

export const ConditionalRender = ({
  condition,
  ifFalse,
  ifTrue,
}: ConditionalRenderProps) => {
  return condition ? ifTrue : ifFalse;
};
