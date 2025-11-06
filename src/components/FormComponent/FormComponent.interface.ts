import { FieldArrayRenderProps, FormikProps } from "formik";
import { SwitchProps, ViewStyle } from "react-native";
import * as Yup from "yup";
import { IdValue } from "../../interfaces/ScoringInterface";
import { FloatingInputProps } from "../FloatingInput";
import { InfoCardDropdownProps } from "../InfoCardDropdown/InfoCardDropdown.interfaces";

import { ReactNode } from "react";
import { TabsProps } from "../Tabs/Tabs.interfaces";

export interface FormArrayProps {
  showAddButton: boolean;
  addButtonTitle?: string;
  objectToBeAdded?: any;
  minLength?: number;
  maxLength?: number;
  enableDelete?: boolean;
  enableDeleteConfirmation?: boolean;
  deleteConfirmationModalTitle?: string;
  deleteConfirmationModalDescription?: string;
  deleteCallback?: () => Promise<void>;
  deleteCallbackWithoutConfirmation?: () => void;
  deletableIds?: string[];
  formFieldsTitles?: string[];
  renderDeleteIconAtTop?: boolean;
}

export interface FormConfigProps<T> {
  type?:
    | "textInput"
    | "selectModal"
    | "multiSelectModal"
    | "autoCompleteDropdown"
    | "textarea"
    | "radio"
    | "checkbox"
    | "switch"
    | "dragger"
    | "datePicker"
    | "timePicker"
    | "upload"
    | "pill"
    | "fieldArray"
    | "textEditor"
    | "empty";
  onChange?: (value: string) => void;
  renderType?: "section" | "dropdown" | "innerSection";
  renderTypeTitle?: string;
  renderTypeDescription?: string;
  innerSectionTitle?: string;
  innerSectionDescription?: string;
  disableSectionStyling?: boolean;
  innerConfig?: (FormConfigProps<T> | FormConfigProps<T>[])[];
  required?: boolean;
  label?: string;
  title?: string;
  description?: string;
  identifier?: keyof T;
  options?: IdValue[];
  readonly?: boolean;
  fieldProps?: Partial<
    TabsProps<[]> & FloatingInputProps & InfoCardDropdownProps & SwitchProps
  >;
  fields?: (FormConfigProps<T> | FormConfigProps<T>[])[];
  formArrayProps?: FormArrayProps;
  formikProps?: FormikProps<T>;
  placeholder?: string;
  render?: ReactNode;
  draggerFieldHeight?: number;
  uploadType?: "profile" | "documents";
  entityType?: "team" | "matchDoc";
  deletableId?: string;
  prefix?: ReactNode;
  onSelect?: (value: string) => void;
  initialValue?: string;
  matchId?: string;
  disableDocUpload?: boolean;
  editorRef?: any;
  setDefaultValue?: boolean;
  defalutDropdownOpen?: boolean;
  convertDateToUtc?: boolean;
}

export interface FormComponentProps<T> {
  formConfig: (FormConfigProps<T> | FormConfigProps<T>[])[];
  initialValues?: T;
  validationSchema: Yup.ObjectSchema<any>;
  onValuesChange?: (values: T) => void;
  onSubmit?: (values: T) => void;
  submitButtonTitle?: string;
  getFormRef?: (ref: FormikProps<T>) => void;
  disableSetFieldValue?: boolean;
  readonly?: boolean;
  editorRef?: any;
  hideSubmitButton?: boolean;
  scrollViewContainerStyle?: ViewStyle;
  renderFooter?: ReactNode;
  showErrorsInToast?: boolean;
  isButtonDisabled?: boolean;
  setIsButtonDisabled?: (value: boolean) => void;
}

export interface DeleteModalProps {
  show: boolean;
  index: number;
  arrayHelpers?: FieldArrayRenderProps;
  deleteCallback?: (id: string) => Promise<void>;
  id?: string;
  description?: string;
}

export interface DeleteIconProps<T> {
  field: FormConfigProps<T> | FormConfigProps<T>;
  index: number;
  arrayHelpers: FieldArrayRenderProps;
  setDeleteModalProps: (data: DeleteModalProps) => void;
}
