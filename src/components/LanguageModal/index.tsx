import { t } from "i18next";
import React, { useState } from "react";
import { useSelector } from "react-redux";
import { IdValue } from "../../interfaces/ScoringInterface";
import { languageData } from "../../screens/AccountPreferencesScreen/AccountPreferencesScreen.helpers";
import { setIsLanguageModalOpen } from "../../store/slices/LoginSlice";
import { dispatch, ReducerState } from "../../store/store";
import i18n from "../../utils/i18n";
import { storeValueForKey } from "../../utils/LocalStorage";
import { SelectModalComponent } from "../SelectModalComponent";

export const LanguageModal = () => {
  const openLanguageModal = useSelector(
    (state: ReducerState) => state.login.isLanguageModalOpen
  );

  const [selectedLanguage, setSelectedLanguage] = useState<IdValue>({
    id: "en",
    value: "English",
  });

  const onClose = () => dispatch(setIsLanguageModalOpen(false));

  return (
    openLanguageModal && (
      <SelectModalComponent
        showModal={openLanguageModal}
        onClose={onClose}
        onClickCancel={onClose}
        onClickOk={(data) => {
          i18n.changeLanguage(data?.id as string);
          storeValueForKey("user-language", JSON.stringify(data));
          setSelectedLanguage(data);
          onClose();
        }}
        headerTitle={t("SELECT_LANGUAGE")}
        value={selectedLanguage}
        data={languageData}
        contentStyle={{ width: "70%", height: "34%" }}
      />
    )
  );
};
