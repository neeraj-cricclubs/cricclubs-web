import { View, VStack } from "@gluestack-ui/themed";
import { useField } from "formik";
import React, { useMemo, useState } from "react";
import { StyleSheet } from "react-native";
import { MultiSelect } from "react-native-element-dropdown";
import { ConditionalRender } from "../../ConditionalRender";
import LoaderComponent from "../../LoaderComponent";
import { ErrorMessage } from "../ErrorMessage";
import { FieldHeader } from "../FieldHeader";
import { FormConfigProps } from "../FormComponent.interface";

export const MultiSelectDropdown = <T extends {}>(
  props: FormConfigProps<T>
) => {
  const { label, title, identifier, options = [], readonly } = props;

  const [data, setData] = useState(options);

  const [newList, setNewList] = useState<{ id: string; value: string }[]>([]);
  const [loading, setLoading] = useState(false);

  const [field, _, helpers] = useField(identifier as string);

  const { setValue, setTouched } = helpers;

  const value = useMemo(() => field?.value, [field]);
  const name = useMemo(() => field?.name, [field]);

  const [selected, setSelected] = useState(value ?? []);

  return (
    <VStack>
      {title && <FieldHeader {...props} />}
      <ConditionalRender
        condition={loading}
        ifTrue={
          <View h={100}>
            <LoaderComponent />
          </View>
        }
        ifFalse={
          <View style={styles.container}>
            <MultiSelect
              style={styles.dropdown}
              placeholderStyle={styles.placeholderStyle}
              selectedTextStyle={styles.selectedTextStyle}
              inputSearchStyle={styles.inputSearchStyle}
              iconStyle={styles.iconStyle}
              search
              data={[...data, ...newList]}
              labelField="value"
              valueField="id"
              placeholder={label}
              searchPlaceholder="Search..."
              value={selected}
              onChange={(items) => {
                setSelected(items);

                setTouched(true);

                setValue(items);

                const baseValues = options.map((d) => d.id);

                const updatedNewList = newList.filter((item) =>
                  items.includes(item.id)
                );

                const newItems = items
                  .filter(
                    (val) =>
                      !baseValues.includes(val) &&
                      !updatedNewList.some((d) => d.id === val)
                  )
                  .map((val) => ({
                    id: val,
                    value: val,
                  }));

                const finalNewList = [...updatedNewList, ...newItems];
                setNewList(finalNewList);

                setData(options);
              }}
              onChangeText={(e) => {
                if (e?.length === 0) {
                  setData(options);
                } else {
                  const exists = options.some(
                    (d) => d.id.toLowerCase() === e.toLowerCase()
                  );
                  if (!exists) {
                    setData(() => [
                      ...options,
                      {
                        value: `Create "${e}"`,
                        id: e, // Store raw value
                      },
                    ]);
                  }
                }
              }}
              selectedStyle={styles.selectedStyle}
            />
            <ErrorMessage<T> {...{ identifier: name as keyof T }} />
          </View>
        }
      />
    </VStack>
  );
};

const styles = StyleSheet.create({
  container: { padding: 16 },
  dropdown: {
    height: 50,
    backgroundColor: "transparent",
    borderBottomColor: "gray",
    borderBottomWidth: 0.5,
  },
  placeholderStyle: {
    fontSize: 16,
  },
  selectedTextStyle: {
    fontSize: 14,
  },
  iconStyle: {
    width: 20,
    height: 20,
  },
  inputSearchStyle: {
    height: 40,
    fontSize: 16,
  },
  icon: {
    marginRight: 5,
  },
  selectedStyle: {
    borderRadius: 12,
  },
});
