import { useEffect, useState } from "react";

export const LazyComponent = ({
  isVisible,
  children,
}: {
  isVisible: boolean;
  children: JSX.Element;
}) => {
  const [loaded, setLoaded] = useState(isVisible);

  useEffect(() => {
    if (isVisible && !loaded) {
      setLoaded(true);
    }
  }, [isVisible, loaded]);

  return loaded ? children : null;
};
