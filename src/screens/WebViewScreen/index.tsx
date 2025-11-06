import { VStack } from "@gluestack-ui/themed";
import React, { useRef } from "react";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import WebView from "react-native-webview";
import { getStoredValueForKey } from "../../utils/LocalStorage";
import { LOGIN_DETAILS } from "../../utils/strings";

interface WebViewScreenProps {
  route: {
    params: {
      link: string;
      title: string;
    };
  };
}

export const WebViewScreen: React.FC<WebViewScreenProps> = ({ route }) => {
  const { link = "", title = "" } = route.params;
  const { top: statusBarHeight } = useSafeAreaInsets();
  const webViewRef = useRef(null);

  // const [key, setKey] = useState(0);

  // useEffect(() => {
  //   const timeout = setTimeout(() => {
  //     setKey((prevKey) => prevKey + 1); // Reload WebView once after 2 seconds
  //   }, 2000);

  //   return () => clearTimeout(timeout); // Cleanup on unmount
  // }, []);

  // Initialize storage data once
  const injectAccessTokenOnLoad = async () => {
    const storedData = await getStoredValueForKey(LOGIN_DETAILS);
    if (!storedData) return;

    const script = `
      (function() {
        const data = ${JSON.stringify(storedData)};
        localStorage.setItem('userId', data.userId || '');
        localStorage.setItem('userName', data.userName || '');
        localStorage.setItem('fName', data.fName || '');
        localStorage.setItem('lName', data.lName || '');
        localStorage.setItem('X-Auth-Token', data.authToken || '');
        localStorage.setItem('profileImage', data.profileImage || '');
        localStorage.setItem('isGlobalUser', data.isGlobalUser || '');
        localStorage.setItem('email', data.email || '');
        localStorage.setItem('phone', data.phone || '');
        localStorage.setItem('academyClubId', data.academyClubId || '');
        localStorage.setItem('playerId', data.playerId || '');
        localStorage.setItem('userTypeMap', JSON.stringify(data.userTypeMap || {}));
        
        if (data.userTypeMap) {
          let userType = Object.keys(data.userTypeMap).toString();
          localStorage.setItem('academyUserType', userType);
        }
        
        window.ReactNativeWebView.postMessage('LocalStorage updated');
        true; // Add return true at the end
      })();
    `;

    webViewRef.current?.injectJavaScript(script);
  };

  return (
    <VStack flex={1}>
      <VStack h={statusBarHeight} />

      <WebView
        // key={key}
        ref={webViewRef}
        source={{ uri: link }}
        onLoadEnd={injectAccessTokenOnLoad} // Changed from onLoadStart to onLoadEnd
        injectedJavaScriptBeforeContentLoaded={`
              (function() {
                window.ReactNativeWebView.postMessage('WebView initialized');
                true;
              })();
            `}
        javaScriptEnabled={true}
        domStorageEnabled={true}
        startInLoadingState
        onMessage={(event) => {
          console.log(event.nativeEvent);
        }}
        style={{ flex: 1 }}
      />
    </VStack>
  );
};
