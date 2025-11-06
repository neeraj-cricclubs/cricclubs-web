import { FlatList, HStack, Text, VStack } from "@gluestack-ui/themed";
import React, { useCallback, useState } from "react";
import { useTranslation } from "react-i18next";
import {
  getSearchUsersThunk,
  saveChangeScorerThunk,
} from "../../api/thunks/liveScoringThunk";
import CustomButton from "../../components/CustomButton";
import LoaderComponent from "../../components/LoaderComponent";
import ModalComponent from "../../components/ModalComponent";
import { SearchComponent } from "../../components/SearchComponent";
import { SelectPlayerCardComponent } from "../../components/SelectPlayerCardComponent";
import { setError, setIsErrorModalOpen } from "../../store/slices/errorSlice";
import { dispatch } from "../../store/store";
import { newDesignColors } from "../../styles/colors";
import {
  glDispatch,
  glUnwrapResult,
} from "../../utils/perf-improvement/gl-redux/gl-redux";
import { Scorer } from "./ChangeScorerScreen.interfaces";

export const ChangeScorerScreen = ({ route, navigation }) => {
  const { selectedFixture } = route.params;

  const { t } = useTranslation();

  const [isLoading, setIsLoading] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [showModal, setShowModal] = useState(false);
  const [scorerList, setScorerList] = useState<Scorer[]>([]);
  const [selectedScorer, setSelectedScorer] = useState<Scorer | null>();

  const onClickSearch = useCallback(async () => {
    if (searchQuery?.length < 3) {
      setShowModal(true);
    } else {
      setIsLoading(true);
      const res = glUnwrapResult(
        await glDispatch(
          getSearchUsersThunk({
            clubId: selectedFixture?.clubId,
            searchStr: searchQuery,
          })
        )
      );

      if (res?.responseState) {
        setScorerList(res?.data);
      }

      setIsLoading(false);
    }
  }, [searchQuery]);

  const onClickSave = useCallback(async () => {
    setIsLoading(true);

    const res = glUnwrapResult(
      await glDispatch(
        saveChangeScorerThunk({
          clubId: selectedFixture?.clubId,
          matchId: selectedFixture?.matchId,
          scorer: Number(selectedScorer?.userID),
        })
      )
    );

    if (res?.responseState) {
      navigation.goBack();
    } else {
      dispatch(setError(res?.errorMessage));
      dispatch(setIsErrorModalOpen(true));
    }

    setIsLoading(false);
  }, [selectedFixture, selectedScorer]);

  const renderItem = useCallback(
    ({ item, index }: { item: Scorer; index: number }) => (
      <SelectPlayerCardComponent
        key={index}
        playerId={item?.userID}
        type={"Add/RemovePlayers"}
        isPlayerSelected={item?.userID === selectedScorer?.userID}
        onSelect={() => setSelectedScorer(item)}
        name={`${item.fname.trim()} ${item.lname.trim()}`}
      />
    ),
    [selectedScorer]
  );

  return isLoading ? (
    <LoaderComponent />
  ) : (
    <VStack flex={1}>
      <HStack mx={13} gap={10} alignItems="center" mt={5}>
        <SearchComponent
          placeholder={t("SEARCH_SCORER")}
          searchQuery={searchQuery}
          setSearchQuery={setSearchQuery}
          containerStyle={{ flex: 1 }}
        />
        <CustomButton
          title={t("SEARCH")}
          textVariant="semiBoldText12White"
          onPress={onClickSearch}
        />
      </HStack>

      <FlatList
        data={scorerList}
        renderItem={renderItem}
        contentContainerStyle={{ paddingHorizontal: 13, marginTop: 10 }}
        // ListEmptyComponent={<View style={{justifyContent:'center',alignContent:'center'}}><Text>No Scorer exits</Text></View>}
      />

      <HStack
        py={10}
        px={13}
        gap={10}
        mt={"auto"}
        alignItems="center"
        justifyContent="flex-end"
      >
        <CustomButton
          title={t("CANCEL")}
          textVariant="semiBoldText12Grey1"
          pressableStyle={{
            backgroundColor: newDesignColors.white,
            borderColor: newDesignColors.grey1,
          }}
          onPress={() => {
            navigation.goBack();
          }}
        />
        <CustomButton
          disabled={!selectedScorer}
          title={t("SAVE_CAMEL_CASE")}
          textVariant="semiBoldText12White"
          onPress={onClickSave}
        />
      </HStack>

      <ModalComponent
        headerTitle={t("ALERT")}
        showModal={showModal}
        onClickCancel={() => {
          setShowModal(false);
        }}
        onClickOk={() => {
          setShowModal(false);
        }}
        onClose={() => {
          setShowModal(false);
        }}
      >
        <Text variant="mediumText13Grey1">
          {t("PLEASE_ENTER_MINIMUM_THREE_CHARACTERS")}
        </Text>
      </ModalComponent>
    </VStack>
  );
};
