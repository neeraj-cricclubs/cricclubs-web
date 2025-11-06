import {
  Card,
  FlatList,
  HStack,
  Image,
  Pressable,
  Text,
  View,
} from "@gluestack-ui/themed";
import { t } from "i18next";
import React, { useState } from "react";
import { useSelector } from "react-redux";
import { getSeriesList } from "../../store/selector";
import { SeriesList } from "../../store/slices/liveScoringSlice";
import { newDesignColors } from "../../styles/colors";
import { CustomModalComponent } from "../CustomModalComponent";
import { DatepickerComponent } from "../DatepickerComponent";
import { useGlSelector } from "../../utils/perf-improvement/gl-redux/gl-redux";

type FilterParams = {
  dateString?: string;
  series?: SeriesList;
};

interface LiveScoringFilterComponentProps {
  isDisabled: boolean;
  onClickSave: ({ dateString, series }: FilterParams) => void;
}

export const LiveScoringFilterComponent = ({
  isDisabled,
  onClickSave,
}: LiveScoringFilterComponentProps) => {
  const [isFilterModalOpen, setIsFilterModalOpen] = useState(false);
  const [isSeriesModalOpen, setIsSeriesModalOpen] = useState(false);
  const [selectedSeries, setSelectedSeries] = useState<SeriesList | null>();
  const [date, setDate] = useState<string | null>();

  const seriesList = useGlSelector(getSeriesList);

  return (
    <View>
      <Pressable
        p={13}
        borderWidth={1}
        borderRadius={15}
        bg={
          isDisabled ? newDesignColors.backgroundColor : newDesignColors.white
        }
        borderColor={
          selectedSeries || date
            ? newDesignColors.primaryColor
            : newDesignColors.borderColor
        }
        disabled={isDisabled}
        onPress={() => {
          setIsFilterModalOpen(true);
        }}
      >
        <Image
          source={require("../../../assets/icons/filterIcon.png")}
          w={17}
          h={17}
          alt=""
        />
      </Pressable>

      <CustomModalComponent
        showModal={isFilterModalOpen}
        onClose={() => {
          setDate(null);
          setSelectedSeries(null);
          setIsSeriesModalOpen(false);
          setIsFilterModalOpen(false);
          onClickSave({ dateString: null, series: null });
        }}
        leftButtonTitle={t("CLEAR_FILTERS")}
        onClickCancel={() => {
          setDate(null);
          setSelectedSeries(null);
          setIsSeriesModalOpen(false);
          setIsFilterModalOpen(false);
          onClickSave({ dateString: null, series: null });
        }}
        saveButtonDisabled={!date && !selectedSeries}
        onClickOk={() => {
          let result: FilterParams = {};

          if (date) {
            result.dateString = date;
          }
          if (selectedSeries) {
            result.series = selectedSeries;
          }

          onClickSave(result);
          setIsFilterModalOpen(false);
        }}
      >
        <View position="relative" mb={8}>
          <Text textAlign="center" mt={8} mb={20} variant="boldTextBlack">
            {t("FILTERS")}
          </Text>
          <Pressable
            p={10}
            mb={17}
            w={"100%"}
            borderWidth={1}
            borderRadius={10}
            bg={newDesignColors.white}
            borderColor={newDesignColors.borderColor}
            onPress={() => {
              setIsSeriesModalOpen(!isSeriesModalOpen);
            }}
          >
            <HStack alignItems="center" justifyContent="space-between">
              <Text variant="mediumTextBlack">
                {selectedSeries?.seriesName ?? t("FILTER_BY_SERIES")}
              </Text>
              <Image
                source={require("../../../assets/icons/arrowDropdown.png")}
                w={23}
                h={23}
                alt=""
                style={{
                  transform: [
                    { rotate: isSeriesModalOpen ? "180deg" : "0deg" },
                  ],
                }}
              />
            </HStack>
          </Pressable>
          <DatepickerComponent
            initialValue={date}
            selectedDate={(date) => {
              setDate(date);
            }}
          />
          {isSeriesModalOpen && (
            <Card
              top={45}
              w={"100%"}
              padding={0}
              borderRadius={10}
              position="absolute"
              bg={newDesignColors.white}
              zIndex={1000}
            >
              <Pressable onPress={() => setIsSeriesModalOpen(false)}>
                <HStack
                  px={10}
                  py={14}
                  alignItems="center"
                  borderBottomWidth={1}
                  justifyContent="space-between"
                  borderBottomColor={newDesignColors.borderColor}
                >
                  <Text variant="mediumTextBlack">
                    {selectedSeries?.seriesName ?? t("FILTER_BY_SERIES")}
                  </Text>
                  <Image
                    source={require("../../../assets/icons/arrowDropdown.png")}
                    w={23}
                    h={23}
                    alt=""
                  />
                </HStack>
              </Pressable>
              <FlatList
                maxHeight={149}
                data={seriesList?.seriesList}
                renderItem={({ item, index }) => (
                  <Pressable
                    mx={10}
                    py={12}
                    key={index}
                    borderBottomColor={newDesignColors.borderColor}
                    borderBottomWidth={
                      index === seriesList?.seriesList?.length - 1 ? 0 : 1
                    }
                    onPress={() => {
                      setSelectedSeries(item as SeriesList);
                      setIsSeriesModalOpen(false);
                    }}
                  >
                    <Text variant="mediumTextDotColor">{item?.seriesName}</Text>
                  </Pressable>
                )}
              />
            </Card>
          )}
        </View>
      </CustomModalComponent>
    </View>
  );
};
