import {ScrollView, Text, View} from '@gluestack-ui/themed';
import React, {ReactNode} from 'react';
import {ViewStyle} from 'react-native';
import {colors} from '../styles/colors';
import {ConditionalRender} from './ConditionalRender';

export interface ColumnProps<T> {
  title: string;
  render?: (data: T) => ReactNode;
  renderTitle?: () => ReactNode;
  dataLabel?: keyof T;
  style?: ViewStyle;
}

interface TableProps<T> {
  dataSource: T[];
  columns?: ColumnProps<T>[];
  headerHeight?: number;
  rowHeight?: number;
}

export const Table = <T extends {}>({
  dataSource,
  columns,
  headerHeight = 70,
  rowHeight = 70,
}: TableProps<T>) => {
  return (
    <ScrollView>
      <View
        flexDirection="row"
        borderWidth={1}
        borderColor={colors.borderColor3}>
        {columns?.map((column, index) => (
          <View
            key={`column${index + 1}`}
            borderRightWidth={1}
            borderRightColor={colors.borderColor3}
            flex={1}
            style={column?.style ?? {}}>
            <ConditionalRender
              condition={!!column?.renderTitle}
              ifTrue={
                <View
                  borderBottomWidth={1}
                  height={headerHeight}
                  borderBottomColor={colors.borderColor3}
                  justifyContent="center">
                  {column?.renderTitle?.()}
                </View>
              }
              ifFalse={
                <View
                  borderBottomWidth={1}
                  height={headerHeight}
                  borderBottomColor={colors.borderColor3}
                  justifyContent="center">
                  <Text
                    textAlign="center"
                    p={10}
                    fontSize={'$xs'}
                    fontWeight={'bold'}>
                    {column.title}
                  </Text>
                </View>
              }
            />
            {dataSource?.map((data, rowIndex) => (
              <View
                key={`row${rowIndex}`}
                borderBottomWidth={1}
                borderBottomColor={colors.borderColor3}
                justifyContent="center"
                alignItems="center"
                height={rowHeight}
                style={column?.style ?? {}}
                p={3}>
                <ConditionalRender
                  condition={!!column?.render}
                  ifTrue={column?.render?.(data)}
                  ifFalse={
                    <Text fontSize={'$xs'}>
                      {data[column.dataLabel] as string}
                    </Text>
                  }
                />
              </View>
            ))}
          </View>
        ))}
      </View>
    </ScrollView>
  );
};
