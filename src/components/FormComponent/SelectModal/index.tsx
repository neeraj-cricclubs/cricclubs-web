import { View } from "@gluestack-ui/themed";
import { useField } from "formik";
import React, { useCallback, useEffect, useMemo, useState } from "react";
import { IdValue } from "../../../interfaces/ScoringInterface";
import { InfoCardDropdown } from "../../InfoCardDropdown";
import { SelectModalComponent } from "../../SelectModalComponent";
import { ErrorMessage } from "../ErrorMessage";
import { FormConfigProps } from "../FormComponent.interface";

export const SelectModal = <T extends {}>(props: FormConfigProps<T>) => {
  const { label, title, identifier, options, onChange, required, readonly } =
    props;

  const [openModal, setOpenModal] = useState(false);

  const [field, _, helpers] = useField(identifier as string);

  const { setValue, setTouched } = helpers;

  const value = useMemo(() => field?.value, [field]);
  const name = useMemo(() => field?.name, [field]);

  const handleChange = useCallback((id: string) => {
    setTouched(true);
    setValue(id);
  }, []);

  const modalCloseHandler = useCallback(() => {
    setOpenModal(false);
  }, []);

  const dropdownValue = useMemo(
    () => options?.find((option) => option?.id === value),
    [options, value]
  );

  const onClickOkHandler = useCallback(
    (data: IdValue) => {
      handleChange?.(data?.id as string);
      onChange?.(data?.id as string);
    },
    [onChange]
  );

  useEffect(() => {
    setValue?.(value as string);
  }, []);

  return (
    <View>
      <InfoCardDropdown
        title={label ?? ""}
        value={(dropdownValue?.value as string) ?? ""}
        onPress={() => !readonly && setOpenModal(true)}
        required={required}
        hideDropdownIcon={readonly}
        style={{ opacity: readonly ? 0.8 : 1 }}
      />
      <ErrorMessage<T> {...{ identifier: name as keyof T }} />
      {openModal && (
        <SelectModalComponent
          showModal={openModal}
          value={dropdownValue}
          data={options ?? []}
          onClose={modalCloseHandler}
          headerTitle={label}
          onClickCancel={modalCloseHandler}
          onClickOk={onClickOkHandler}
          contentStyle={{ maxHeight: "60%" }}
        />
      )}
    </View>
  );
};
