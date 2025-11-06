import {
  HStack,
  Image,
  KeyboardAvoidingView,
  Pressable,
  ScrollView,
  Text,
  useToast,
  View,
  VStack,
} from "@gluestack-ui/themed";
import { FieldArray, Formik, FormikProps } from "formik";
import { t } from "i18next";
import React, { useCallback, useEffect, useRef, useState } from "react";
import { Platform } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { newDesignColors } from "../../styles/colors";
import {
  AUTO_COMPLETE_DROPDOWN,
  CHECKBOX,
  DATE_PICKER,
  DRAGGER,
  EMPTY,
  MULTI_SELECT_DROPDOWN,
  MULTI_SELECT_MODAL,
  PILL,
  RADIO,
  SELECT_MODAL,
  SWITCH,
  TEXT_AREA,
  TEXT_EDITOR,
  TEXT_INPUT,
  TIME_PICKER,
  UPLOAD,
} from "../../utils/strings";
import { ConditionalRender } from "../ConditionalRender";
import { DeleteModal } from "../DeleteModal";
import { Dropdown } from "../Dropdown";
import { ShowToast } from "../ShowToast";
import { SubmitButton } from "../SubmitButton";
import { AutoCompleteDropdown } from "./AutoCompleteDropdown";
import { CheckboxField } from "./CheckboxField";
import { DatePickerField } from "./DatePickerField";
import { DraggerField } from "./DraggerField";
import { getFormattedErrorString } from "./FormComponent.helpers";
import {
  DeleteIconProps,
  DeleteModalProps,
  FormComponentProps,
  FormConfigProps,
} from "./FormComponent.interface";
import { MultiSelectDropdown } from "./MultiSelectDropdown";
import { MultiSelectModal } from "./MultiSelectModal";
import { PillsField } from "./PillsField";
import { RadioField } from "./RadioField";
import { SelectModal } from "./SelectModal";
import { SwitchField } from "./SwitchField";
import { TextAreaField } from "./TextArea";
import { TextEditorField } from "./TextEditorField";
import { TextInputField } from "./TextInputField";
import { TimePickerField } from "./TimePickerField";
import { UploadField } from "./UploadField";

const DeleteIcon = <T extends {}>({
  field,
  arrayHelpers,
  index,
  setDeleteModalProps,
}: DeleteIconProps<T>) => {
  return (
    <ConditionalRender
      condition={!!field?.formArrayProps?.enableDelete}
      ifTrue={
        <Pressable
          alignSelf="center"
          onPress={() => {
            if (field?.formArrayProps?.deletableIds?.[index]) {
              setDeleteModalProps({
                arrayHelpers,
                index,
                show: true,
                deleteCallback: field?.formArrayProps?.deleteCallback,
                id: field?.formArrayProps?.deletableIds?.[index],
                description:
                  field?.formArrayProps?.deleteConfirmationModalDescription,
              });
            } else {
              arrayHelpers?.remove(index);
              field?.formArrayProps?.deleteCallbackWithoutConfirmation?.();
            }
          }}
        >
          <Image
            source={require("../../../assets/icons/delete.png")}
            h={17}
            w={17}
            alt=""
          />
        </Pressable>
      }
      ifFalse={<></>}
    />
  );
};

export const FormComponent = <T extends {}>({
  formConfig,
  initialValues,
  validationSchema,
  onValuesChange,
  onSubmit,
  submitButtonTitle = t("SUBMIT"),
  getFormRef,
  isButtonDisabled = false,
  setIsButtonDisabled = () => {},
  readonly = false,
  hideSubmitButton = false,
  scrollViewContainerStyle = {},
  renderFooter,
  showErrorsInToast,
}: FormComponentProps<T>) => {
  const formRef = useRef<FormikProps<T>>(null);
  const { top: statusBarHeight } = useSafeAreaInsets();
  const toast = useToast();

  const [deleteModalProps, setDeleteModalProps] = useState<DeleteModalProps>({
    show: false,
    index: 0,
    arrayHelpers: undefined,
    deleteCallback: async () => {},
    id: undefined,
    description: "",
  });

  const Fields: any = {
    [TEXT_INPUT]: TextInputField,
    [SELECT_MODAL]: SelectModal,
    [MULTI_SELECT_MODAL]: MultiSelectModal,
    [AUTO_COMPLETE_DROPDOWN]: AutoCompleteDropdown,
    [TEXT_AREA]: TextAreaField,
    [DATE_PICKER]: DatePickerField,
    [TIME_PICKER]: TimePickerField,
    [RADIO]: RadioField,
    [SWITCH]: SwitchField,
    [CHECKBOX]: CheckboxField,
    [PILL]: PillsField,
    [DRAGGER]: DraggerField,
    [TEXT_EDITOR]: TextEditorField,
    [UPLOAD]: UploadField,
    [MULTI_SELECT_DROPDOWN]: MultiSelectDropdown,
    [EMPTY]: () => <></>,
  };

  const renderFormField = (
    field: FormConfigProps<T> | FormConfigProps<T>[],
    formikProps: FormikProps<T>
  ) => {
    if (Array.isArray(field))
      return (
        <HStack flex={1} flexWrap="wrap">
          {field.map((item, idx) => (
            <View key={idx} mr={10} mb={10} flex={1}>
              {renderFormField(item, formikProps)}
            </View>
          ))}
        </HStack>
      );

    if (field?.type === "fieldArray")
      return (
        <FieldArray
          name={field.identifier as string}
          render={(arrayHelpers) => (
            <View>
              {field.fields?.map((subField, index) => (
                <HStack key={index} mb={15} alignItems="center" gap={10}>
                  <HStack
                    justifyContent="space-between"
                    alignItems="center"
                    mb={10}
                  >
                    {field?.formArrayProps?.formFieldsTitles?.[index] && (
                      <Text variant="mediumText10Black">
                        {field?.formArrayProps?.formFieldsTitles?.[index]}
                      </Text>
                    )}
                    {field?.formArrayProps?.renderDeleteIconAtTop && (
                      <DeleteIcon<T>
                        {...{
                          arrayHelpers,
                          field,
                          index,
                          setDeleteModalProps,
                        }}
                      />
                    )}
                  </HStack>
                  {subField?.innerConfig
                    ? renderTypeofFields(subField.innerConfig, formikProps)
                    : renderFormField(subField, formikProps)}
                  {!field?.formArrayProps?.renderDeleteIconAtTop &&
                    field?.formArrayProps?.enableDelete && (
                      <DeleteIcon<T>
                        {...{
                          arrayHelpers,
                          field,
                          index,
                          setDeleteModalProps,
                        }}
                      />
                    )}
                </HStack>
              ))}
              {field?.formArrayProps?.showAddButton && (
                <SubmitButton
                  title={field?.formArrayProps?.addButtonTitle ?? ""}
                  onPress={() => {
                    if (
                      field?.formArrayProps?.maxLength &&
                      (field.fields?.length ?? 0) <
                        field.formArrayProps.maxLength
                    ) {
                      arrayHelpers.push(field.formArrayProps.objectToBeAdded);
                    } else if (!field.formArrayProps.maxLength) {
                      arrayHelpers.push(field.formArrayProps.objectToBeAdded);
                    }
                  }}
                  pressableStyle={{ alignSelf: "flex-end", marginVertical: 5 }}
                  prefix={
                    <Image
                      source={require("../../../assets/icons/add-circle.png")}
                      h={13}
                      w={13}
                      alt=""
                      tintColor={newDesignColors.primaryColor}
                    />
                  }
                  type="link"
                />
              )}
            </View>
          )}
        />
      );

    const FieldWrapper = Fields[field?.type ?? ""];
    const { required = true, editorRef, identifier } = field;

    return (
      <View flex={1}>
        <FieldWrapper<T>
          {...{
            ...field,
            formikProps,
            required,
            readonly: field?.readonly ?? readonly,
            key: identifier,
            ref: editorRef,
          }}
        />
        {field?.render}
      </View>
    );
  };

  const renderTypeofFields = (
    data: (FormConfigProps<T> | FormConfigProps<T>[])[],
    formikProps: FormikProps<T>
  ) => (
    <VStack gap={10}>
      {data?.map((field, index) => {
        switch (field?.renderType) {
          case "dropdown":
            return (
              <Dropdown
                key={index}
                title={field?.renderTypeTitle ?? ""}
                render={
                  <ConditionalRender
                    condition={field?.render}
                    ifTrue={field?.render}
                    ifFalse={
                      <View px={13} py={10}>
                        {renderTypeofFields(
                          field?.innerConfig ?? [],
                          formikProps
                        )}
                      </View>
                    }
                  />
                }
                defaultOpen={field?.defalutDropdownOpen}
              />
            );
          case "innerSection":
            return (
              <View key={index} bg={newDesignColors?.white}>
                {field?.innerSectionTitle && (
                  <Text variant="mediumText10Black" pb={10}>
                    {field?.innerSectionTitle}
                  </Text>
                )}
                {field?.innerSectionDescription && (
                  <Text variant="mediumText9DotColor" pb={10}>
                    {field?.innerSectionDescription}
                  </Text>
                )}
                <View>
                  {renderTypeofFields(field?.innerConfig ?? [], formikProps)}
                </View>
              </View>
            );
          case "section":
            return (
              <View
                key={index}
                bg={newDesignColors?.white}
                py={15}
                borderWidth={1}
                borderColor={newDesignColors?.borderColor}
                borderRadius={10}
              >
                {field?.renderTypeTitle && (
                  <Text variant="cardText" pb={10} px={13}>
                    {field?.renderTypeTitle}
                  </Text>
                )}
                {field?.renderTypeDescription && (
                  <Text variant="mediumText9DotColor" pb={10} px={13}>
                    {field?.renderTypeDescription}
                  </Text>
                )}
                <View px={13}>
                  {renderTypeofFields(field?.innerConfig ?? [], formikProps)}
                </View>
              </View>
            );
          default:
            return (
              <View key={index}>{renderFormField(field, formikProps)}</View>
            );
        }
      })}
    </VStack>
  );

  const onClickDeleteConfirmHandler = useCallback(async () => {
    if (deleteModalProps?.arrayHelpers) {
      await deleteModalProps?.deleteCallback?.(deleteModalProps?.id ?? "");
      deleteModalProps.arrayHelpers?.remove(deleteModalProps.index);
      deleteModalCloseHandler();
    }
  }, [deleteModalProps]);

  const deleteModalCloseHandler = useCallback(() => {
    setDeleteModalProps({ show: false, index: 0, arrayHelpers: undefined });
  }, []);

  useEffect(() => {
    if (formRef.current) {
      formRef.current?.validateForm();
      getFormRef?.(formRef.current);
    }
    initialValues && onValuesChange?.(initialValues);
  }, [getFormRef, formRef]);

  return (
    <VStack flex={1} py={10}>
      {deleteModalProps?.show && (
        <DeleteModal
          description={deleteModalProps?.description ?? ""}
          showModal={deleteModalProps?.show}
          onClickCancel={deleteModalCloseHandler}
          onClose={deleteModalCloseHandler}
          onClickOk={onClickDeleteConfirmHandler}
        />
      )}
      <Formik
        validationSchema={validationSchema}
        initialValues={initialValues as T}
        enableReinitialize
        innerRef={formRef}
        onSubmit={(values) => onSubmit?.(values)}
      >
        {(formikProps) => {
          useEffect(() => {
            onValuesChange?.(formikProps.values);
          }, [formikProps.values]);

          return (
            <VStack flex={1}>
              <KeyboardAvoidingView
                style={{ flex: 1 }}
                behavior={Platform.OS === "ios" ? "padding" : "height"}
                keyboardVerticalOffset={100}
              >
                <ScrollView
                  keyboardShouldPersistTaps="handled"
                  contentContainerStyle={{
                    paddingHorizontal: 13,
                    paddingBottom: 60,
                    minHeight: 600, // For web
                    ...scrollViewContainerStyle,
                  }}
                >
                  {renderTypeofFields(formConfig, formikProps)}
                </ScrollView>
              </KeyboardAvoidingView>
            </VStack>
          );
        }}
      </Formik>
      {!hideSubmitButton && (
        <View py={10} px={10} opacity={readonly ? 0 : 1}>
          <SubmitButton
            title={submitButtonTitle}
            onPress={() => {
              if(isButtonDisabled) return
              setIsButtonDisabled(true)  
              if (
                showErrorsInToast &&
                Object?.keys(formRef?.current?.errors ?? {})?.length > 0
              ) {
                ShowToast({
                  title: getFormattedErrorString(
                    formRef?.current?.errors ?? {}
                  ),
                  toast,
                  variant: "Error",
                });
                setIsButtonDisabled(false)
              }

              formRef?.current?.handleSubmit();
            }}
            pressableStyle={{ alignSelf: "stretch", height: 40 }}
          />
        </View>
      )}
      {renderFooter}
    </VStack>
  );
};
