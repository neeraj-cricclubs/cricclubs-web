import { Image, Pressable, Text, View, VStack } from "@gluestack-ui/themed";
import { useField } from "formik";
import moment from "moment";
import React, {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import ReactDatePicker from "react-datepicker";
import "react-datepicker/dist/react-datepicker.css";
import { Platform } from "react-native";
import DatePicker from "react-native-date-picker";
import { newDesignColors } from "../../../styles/colors";
import { ConditionalRender } from "../../ConditionalRender";
import ModalComponent from "../../ModalComponent";
import { ErrorMessage } from "../ErrorMessage";
import { FormConfigProps } from "../FormComponent.interface";
import { FormLabel } from "../FormLabel";

export const DatePickerField = <T extends {}>(props: FormConfigProps<T>) => {
  const {
    label,
    required,
    identifier,
    readonly,
    convertDateToUtc = false,
  } = props;
  const [isDatePickerOpen, setIsDatePickerOpen] = useState(false);
  const webPickerRef = useRef<HTMLDivElement>(null);
  const datePickerRef = useRef<ReactDatePicker>(null);

  const [field, _, helpers] = useField(identifier as string);
  const { setValue, setTouched } = helpers;

  const date = useMemo(() => field?.value, [field]);
  const name = useMemo(() => field?.name, [field]);

  const onConfirmDataHandler = useCallback(
    (date: Date) => {
      setTouched(true);

      // Construct date in UTC
      const utcDate = new Date(
        Date.UTC(date.getFullYear(), date.getMonth(), date.getDate())
      );

      setValue(convertDateToUtc ? `${date}` : utcDate?.toISOString()); // Correctly gives 2025-06-16T00:00:00.000Z
      setIsDatePickerOpen(false);
    },
    [setTouched, setValue]
  );

  // Handle web date picker outside clicks
  useEffect(() => {
    if (Platform.OS !== "web" || !isDatePickerOpen) return;

    const handleClickOutside = (event: MouseEvent) => {
      if (
        webPickerRef.current &&
        !webPickerRef.current.contains(event.target as Node)
      ) {
        setIsDatePickerOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [isDatePickerOpen]);

  // Programmatically open web date picker
  useEffect(() => {
    if (Platform.OS === "web" && isDatePickerOpen && datePickerRef.current) {
      datePickerRef.current.setOpen(true);
    }
  }, [isDatePickerOpen]);

  return (
    <View position="relative">
      <Pressable
        h={53}
        flexDirection="row"
        borderWidth={1}
        borderColor={newDesignColors?.borderColor}
        py={10}
        px={13}
        bg={newDesignColors?.white}
        justifyContent="space-between"
        alignItems="center"
        borderRadius={15}
        onPress={() => !readonly && setIsDatePickerOpen(!isDatePickerOpen)}
      >
        <VStack gap={6}>
          <FormLabel title={label ?? ""} required={required} />
          <Text variant="semiBoldText12Black">
            <ConditionalRender
              condition={!!date}
              ifTrue={moment(date).format("DD/MM/YYYY")}
              ifFalse={"dd/mm/yyyy"}
            />
          </Text>
        </VStack>
        <Image
          source={require("../../../../assets/icons/calendar_month.png")}
          h={23}
          w={23}
          alt="Calendar icon"
        />
      </Pressable>

      {/* Web Date Picker */}
      {Platform.OS === "web" && isDatePickerOpen && (
        <ModalComponent
          showModal={isDatePickerOpen}
          onClose={() => setIsDatePickerOpen(false)}
          contentStyle={{
            height: 300,
          }}
          bodyStyle={{
            flex: 1,
            marginTop: 15,
          }}
          disableFooter
        >
          <div
            ref={webPickerRef}
            style={{
              position: "absolute",
              top: "100%",
              left: 0,
              zIndex: 1000,
              backgroundColor: "white",
              borderRadius: 15,
              marginTop: 10,
              width: "100%",
              justifyContent: "center",
              alignItems: "center",
              display: "flex",
            }}
          >
            <ReactDatePicker
              ref={datePickerRef}
              selected={date ? new Date(date) : null}
              onChange={onConfirmDataHandler}
              dateFormat="dd/MM/yyyy"
              open={isDatePickerOpen}
              inline
              onClickOutside={() => setIsDatePickerOpen(false)}
            />
          </div>
        </ModalComponent>
      )}

      {/* Mobile Date Picker */}
      {Platform.OS !== "web" && (
        <DatePicker
          mode="date"
          modal
          open={isDatePickerOpen}
          onConfirm={onConfirmDataHandler}
          date={date ? new Date(date as string) : new Date()}
          onCancel={() => setIsDatePickerOpen(false)}
        />
      )}

      <ErrorMessage<T> {...{ identifier: name as keyof T }} />
    </View>
  );
};
