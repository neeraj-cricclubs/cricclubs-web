import { HStack, Pressable, Text } from "@gluestack-ui/themed";
import { t } from "i18next";
import moment from "moment";
import React, { useEffect, useRef, useState } from "react";
import ReactDatePicker from "react-datepicker";
import "react-datepicker/dist/react-datepicker.css";
import { Platform } from "react-native";
import ReactNativeDatePicker from "react-native-date-picker";
import Calendar from "../../../assets/svgs/calendar.svg";
import { newDesignColors } from "../../styles/colors";
import ModalComponent from "../ModalComponent";

interface DatepickerComponentProps {
  initialValue?: string;
  selectedDate: (date: string) => void;
}

export const DatepickerComponent = ({
  initialValue,
  selectedDate,
}: DatepickerComponentProps) => {
  const [isDatePickerOpen, setIsDatePickerOpen] = useState(false);
  const [currentDate, setCurrentDate] = useState<Date>(
    initialValue ? moment(initialValue, "DD/MM/YYYY").toDate() : new Date()
  );
  const webPickerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (initialValue) {
      const parsed = moment(initialValue, "DD/MM/YYYY").toDate();
      setCurrentDate(parsed);
    }
    if (!initialValue && Platform.OS === "web") {
      setCurrentDate(undefined);
    }
  }, [initialValue]);

  // Close web date picker when clicking outside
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

  const handleDateConfirm = (date: Date) => {
    setCurrentDate(date);
    const formatted = moment(date).format("DD/MM/YYYY");
    selectedDate(formatted);
    setIsDatePickerOpen(false);
  };

  const handleDateChange = (date: Date | null) => {
    if (!date) return;
    handleDateConfirm(date);
  };

  return (
    <>
      <Pressable
        p={10}
        mb={17}
        w={"100%"}
        borderWidth={1}
        borderRadius={10}
        bg={newDesignColors.white}
        borderColor={newDesignColors.borderColor}
        onPress={() => setIsDatePickerOpen(true)}
      >
        <HStack alignItems="center" justifyContent="space-between">
          <Text variant="mediumTextBlack">
            {moment(currentDate).format("DD/MM/YYYY") ?? t("FILTER_BY_DATE")}
          </Text>
          <Calendar />
        </HStack>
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
              selected={currentDate}
              onChange={handleDateChange}
              dateFormat="dd/MM/yyyy"
              open={isDatePickerOpen}
              inline
              onClickOutside={() => setIsDatePickerOpen(false)}
            />
          </div>
        </ModalComponent>
      )}

      {/* Mobile Date Picker */}
      {Platform.OS !== "web" && isDatePickerOpen && (
        <ReactNativeDatePicker
          mode="date"
          modal
          open={isDatePickerOpen}
          date={currentDate}
          onConfirm={handleDateConfirm}
          onCancel={() => setIsDatePickerOpen(false)}
        />
      )}
    </>
  );
};
