import {
  HStack,
  RefreshControl,
  ScrollView,
  SectionList,
  Text,
  View,
} from "@gluestack-ui/themed";
import React, {
  forwardRef,
  memo,
  ReactNode,
  useCallback,
  useEffect,
  useImperativeHandle,
  useMemo,
  useRef,
  useState,
} from "react";
import { Dimensions, StyleSheet, TouchableOpacity } from "react-native";
import { newDesignColors } from "../../styles/colors";
import { ConditionalRender } from "../ConditionalRender";
import { LazyComponent } from "../LazyComponent";

const { width, height } = Dimensions.get("window");

type Tab = {
  label: string;
  component: JSX.Element;
  ref?: any;
  render?: ReactNode;
};

type SwiperTabsProps = {
  tabs: Tab[];
  Header?: ReactNode;
  initialTab?: number;
  renderInTabs?: ReactNode;
  type?: "pill" | "normal";
  selectedTabIndex?: (index: number) => void;
  disableMountOnFocus?: boolean;
  onRefreshCallback?: () => Promise<void>;
  onChangeTab?: (index: number) => void;
};

const DATA = [
  {
    title: "tab1",
    data: ["CricClubs"],
  },
];

export interface SwiperTabsMethods {
  changeActiveIndex?: (index: number) => void;
}

export const SwiperTabs: React.FC<SwiperTabsProps> = memo(
  forwardRef(
    (
      {
        tabs,
        Header,
        initialTab,
        renderInTabs,
        selectedTabIndex,
        onChangeTab,
        type = "pill",
        disableMountOnFocus = false,
        onRefreshCallback,
      },
      ref
    ) => {
      const [activeIndex, setActiveIndex] = useState(initialTab ?? 0);
      const [loadedIndices, setLoadedIndices] = useState<number[]>([
        initialTab ?? 0,
      ]);
      const [loading, setLoading] = useState(false);
      const scrollViewRef = useRef<ScrollView>(null);

      const handleTabPress = (index: number) => {
        selectedTabIndex?.(index);
        onChangeTab?.(index);
        setActiveIndex(index);
        if (!loadedIndices.includes(index)) {
          setLoadedIndices((prev) => [...prev, index]);
        }
        const tabWidth = 100;
        const scrollPosition = Math.max(0, index * tabWidth - tabWidth * 2);
        scrollViewRef.current?.scrollTo({ x: scrollPosition, animated: true });
      };

      const memorizedTabs = useMemo(
        () =>
          tabs?.map((tab, index) => (
            <ConditionalRender
              condition={disableMountOnFocus}
              ifTrue={
                <View
                  style={styles.slide}
                  h={activeIndex === index ? undefined : 0}
                  w={activeIndex === index ? undefined : 0}
                  opacity={activeIndex === index ? 1 : 0}
                >
                  {tab.component}
                </View>
              }
              ifFalse={
                <ConditionalRender
                  condition={activeIndex === index}
                  ifTrue={
                    <LazyComponent isVisible={loadedIndices.includes(index)}>
                      <View key={index} style={styles.slide}>
                        {tab.component}
                      </View>
                    </LazyComponent>
                  }
                  ifFalse={<></>}
                />
              }
            />
          )),
        [tabs, loadedIndices, activeIndex]
      );

      const scrollViewTabs = useMemo(
        () => (
          <HStack
            px={type === "pill" ? 7 : undefined}
            py={type === "pill" ? 10 : undefined}
            bg={newDesignColors.backgroundColor}
            alignItems="center"
          >
            <ScrollView
              ref={scrollViewRef}
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.scrollContainer}
            >
              <HStack gap={10}>
                {tabs?.map((tab, index) => (
                  <ConditionalRender
                    condition={type === "pill"}
                    ifTrue={
                      <TouchableOpacity
                        key={index}
                        onPress={() => handleTabPress(index)}
                        style={[
                          styles.tabButton,
                          {
                            backgroundColor:
                              activeIndex === index
                                ? newDesignColors.primaryColor
                                : newDesignColors.white,
                          },
                        ]}
                      >
                        <Text
                          variant={
                            activeIndex === index
                              ? "mediumText12White"
                              : "mediumTextBlack"
                          }
                          bg={"transparent"}
                        >
                          {tab.label}
                        </Text>
                      </TouchableOpacity>
                    }
                    ifFalse={
                      <TouchableOpacity
                        key={index}
                        onPress={() => handleTabPress(index)}
                        style={{
                          width: (width - 30) / (tabs?.length ?? 1),
                          borderBottomWidth: activeIndex === index ? 2 : 0,
                          borderColor:
                            activeIndex === index
                              ? newDesignColors?.primaryColor
                              : "",
                          paddingVertical: 10,
                        }}
                      >
                        <Text variant={"mediumTextBlack"} textAlign="center">
                          {tab.label}
                        </Text>
                      </TouchableOpacity>
                    }
                  />
                ))}
              </HStack>
            </ScrollView>
            {renderInTabs}
          </HStack>
        ),
        [activeIndex, handleTabPress, tabs]
      );

      const container = useMemo(
        () => (
          <View style={styles.container}>
            {scrollViewTabs}
            <View style={styles.remainingHeight}>{memorizedTabs}</View>
          </View>
        ),
        [scrollViewTabs, memorizedTabs]
      );

      const keyExtractor = useCallback((item, index) => item + index, []);

      const renderItem = useCallback(
        () => <View style={styles.remainingHeight}>{memorizedTabs}</View>,
        [memorizedTabs]
      );

      const memorizedHeader = useMemo(() => Header, [Header]);

      useImperativeHandle(
        ref,
        () => {
          return {
            changeActiveIndex: (index: number) => {
              handleTabPress(index);
            },
          };
        },
        []
      );

      useEffect(() => {
        selectedTabIndex?.(initialTab ? Number(initialTab) : 0);
      }, [initialTab]);

      return (
        <View style={styles.container}>
          <ConditionalRender
            condition={!!Header}
            ifTrue={
              <>
                {/* <BgLoader /> */}
                <SectionList
                  sections={DATA}
                  ListHeaderComponent={memorizedHeader as any}
                  keyExtractor={keyExtractor}
                  renderItem={renderItem}
                  renderSectionHeader={() => scrollViewTabs}
                  stickySectionHeadersEnabled={true}
                  contentContainerStyle={{ flexGrow: 1 }}
                  refreshControl={
                    <RefreshControl
                      refreshing={loading}
                      onRefresh={async () => {
                        setLoading(true);
                        await onRefreshCallback?.();
                        await tabs?.[activeIndex]?.ref?.current?.onRefresh();
                        setLoading(false);
                      }}
                      colors={[newDesignColors.primaryColor]}
                    />
                  }
                  // key={index}
                />
              </>
            }
            ifFalse={container}
          />
          {tabs?.[activeIndex]?.render}
        </View>
      );
    }
  )
);

const styles = StyleSheet.create({
  container: { flex: 1 },
  scrollContainer: {
    paddingHorizontal: 10,
    alignItems: "center",
    flexGrow: 1,
  },
  tabButton: { padding: 10, borderRadius: 8 },
  slide: {
    width,
    flex: 1,
    flexGrow: 1,
  },
  remainingHeight: {
    flex: 1,
  },
});
