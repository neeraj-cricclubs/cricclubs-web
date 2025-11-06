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
import { FieldHeader } from "../FieldHeader";
import { FormConfigProps } from "../FormComponent.interface";
import { FormLabel } from "../FormLabel";

export const TimePickerField = <T extends {}>(props: FormConfigProps<T>) => {
  const { label, required, identifier, title, readonly } = props;
  const [isDatePickerOpen, setIsDatePickerOpen] = useState(false);
  const webPickerRef = useRef<HTMLDivElement>(null);
  const datePickerRef = useRef<ReactDatePicker>(null);

  const [field, _, helpers] = useField(identifier as string);
  const { setValue, setTouched } = helpers;

  const time = useMemo(() => {
    if (!field?.value) return null;

    const parsedTime = moment(
      field.value,
      [
        "h:mm A", // 6:00 AM
        "h:mmA", // 6:00AM
        "hh:mm a", //
        "HH:mm", // 06:00 (24-hour format)
        moment.ISO_8601, // ISO String
      ],
      true
    ); // `true` ensures strict parsing

    return parsedTime.isValid() ? moment(parsedTime).local().format() : null;
  }, [field?.value]);

  const name = useMemo(() => field?.name, [field?.name]);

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

  const datePickerCloseHandler = useCallback(() => {
    setIsDatePickerOpen(false);
  }, []);

  const onConfirmDataHandler = useCallback(
    (time: Date) => {
      setTouched(true);
      setValue(moment(time).local().format());
      datePickerCloseHandler();
    },
    [setTouched, setValue, datePickerCloseHandler]
  );

  return (
    <View position="relative">
      {title && <FieldHeader {...props} />}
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
        onPress={() => !readonly && setIsDatePickerOpen(true)}
      >
        <VStack gap={7}>
          <FormLabel title={label ?? ""} required={required} />
          <Text variant="semiBoldText12Black">
            <ConditionalRender
              condition={time && time !== ""}
              ifTrue={moment(time).format("HH:mm")}
              ifFalse={"hh:mm"}
            />
          </Text>
        </VStack>
        <Image
          source={require("../../../../assets/icons/alarm.png")}
          h={23}
          w={23}
          alt="Time icon"
        />
      </Pressable>

      {/* Web Time Picker */}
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
              showTimeSelect
              showTimeSelectOnly
              timeIntervals={5}
              timeCaption="Time"
              dateFormat="h:mm aa"
              ref={datePickerRef}
              selected={time ? new Date(time) : null}
              onChange={onConfirmDataHandler}
              open={isDatePickerOpen}
              inline
              onClickOutside={() => setIsDatePickerOpen(false)}
            />
          </div>
        </ModalComponent>
      )}

      {/* Mobile Time Picker */}
      {Platform.OS !== "web" && (
        <DatePicker
          mode="time"
          modal
          open={isDatePickerOpen}
          onConfirm={onConfirmDataHandler}
          date={
            time && time !== ""
              ? new Date(moment(time).local().format() as string)
              : new Date()
          }
          onCancel={datePickerCloseHandler}
        />
      )}

      <ErrorMessage<T> {...{ identifier: name as keyof T }} />
    </View>
  );
};
