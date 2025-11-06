import { RefreshControl, View } from "@gluestack-ui/themed";
import React, {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { InteractionManager } from "react-native";
import { Tabs } from "react-native-collapsible-tab-view";
import { newDesignColors } from "../../styles/colors";
import { height } from "../../utils/common";
import { CollapsableTabNavigatorTabBar } from "../CollapsableTabNavigatorTabBar";
import { ConditionalRender } from "../ConditionalRender";
import LoaderComponent from "../LoaderComponent";
import { CollapsableTabViewProps } from "./CollapsableTabView.interface";
import { RenderTabs } from "./RenderTabs";

export const CollapsableTabView = ({
  data,
  Header,
  initialTab,
  onRefreshCallback,
}: CollapsableTabViewProps) => {
  const [isLoading, setIsLoading] = useState(false);
  const [focusedTab, setFocusedTab] = useState<string>(initialTab);
  const ref = useRef<any>();
  const timeoutRef = useRef<NodeJS.Timeout | null>();

  // Lazy load tab content when needed
  const tabData = useMemo(() => {
    return data?.map((tab) => ({
      name: tab?.name,
      component: (
        <>
          <Tabs.ScrollView
            nestedScrollEnabled={true}
            refreshControl={
              tab?.enableRefresh === false ? undefined : (
                <RefreshControl
                  refreshing={isLoading}
                  onRefresh={async () => {
                    tab?.ref?.current?.onRefresh();
                  }}
                  colors={[newDesignColors.primaryColor]}
                />
              )
            }
          >
            <View ref={ref} position="relative">
              {tab.component}
            </View>
          </Tabs.ScrollView>
          {tab?.render}
        </>
      ),
    }));
  }, [data, isLoading]);

  const debouncedSwitchScreens = useCallback(
    (tabName: string) => {
      InteractionManager.runAfterInteractions(() => {
        setTimeout(() => {
          if (timeoutRef.current) {
            clearTimeout(timeoutRef.current);
          }
          timeoutRef.current = setTimeout(() => {
            setFocusedTab(tabName);
          }, 300);
        }, 0);
      });
    },
    [focusedTab]
  );

  // Memoized Tabs Container to prevent unnecessary re-renders
  const MemoizedTabs = useMemo(
    () => (
      <Tabs.Container
        lazy={true}
        renderHeader={Header}
        headerContainerStyle={{
          elevation: 0,
          shadowOffset: { width: 0, height: 0 },
          shadowOpacity: 0,
        }}
        renderTabBar={(props) => (
          <CollapsableTabNavigatorTabBar
            {...{ ...props, focusedTab: { value: focusedTab }, setFocusedTab }}
          />
        )}
        initialTabName={initialTab}
        onTabChange={(properties) => {
          debouncedSwitchScreens(properties?.tabName);
        }}
      >
        {tabData?.map((tab) => (
          <Tabs.Tab name={tab?.name} key={tab?.name}>
            <RenderTabs
              getHeight={({ height: viewHeight, headerHeight }) => {
                ref.current?.setNativeProps({
                  flex: (height - headerHeight + viewHeight) / height,
                });
              }}
            >
              {tab.component}
            </RenderTabs>
          </Tabs.Tab>
        ))}
      </Tabs.Container>
    ),
    [focusedTab, tabData, ref]
  );

  useEffect(() => {
    return () => {
      clearTimeout(timeoutRef.current);
    };
  }, []);

  return (
    <ConditionalRender
      condition={isLoading}
      ifTrue={<LoaderComponent />}
      ifFalse={MemoizedTabs}
    />
  );
};
