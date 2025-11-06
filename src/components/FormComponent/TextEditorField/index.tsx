import {
  CodeBridge,
  RichText,
  TenTapStartKit,
  Toolbar,
  useEditorBridge,
  useEditorContent,
} from "@10play/tentap-editor";
import { KeyboardAvoidingView, SafeAreaView, View } from "@gluestack-ui/themed";
import { useField } from "formik";
import React, {
  forwardRef,
  useEffect,
  useImperativeHandle,
  useMemo,
  useState,
} from "react";
import { Platform, StyleSheet } from "react-native";
import { newDesignColors } from "../../../styles/colors";
import { ErrorMessage } from "../ErrorMessage";
import { FieldHeader } from "../FieldHeader";
import { FormConfigProps } from "../FormComponent.interface";
import { FormLabel } from "../FormLabel";

export const TextEditorField = forwardRef(
  <T extends {}>(props: FormConfigProps<T>, ref: any) => {
    const { label, required, title, formikProps, identifier } = props;

    const [field, _, helpers] = useField(identifier as string);
    const { setValue, setTouched } = helpers;
    const name = useMemo(() => field?.name, [field]);
    const inputValue = useMemo(() => field?.value, [field]);

    const [webContent, setWebContent] = useState(inputValue ?? "");
    const [ReactQuillComponent, setReactQuillComponent] = useState<any>(null);

    const customCodeBlockCSS = `
      background-color: #ffdede;
      color: #cd4242;
      font-size: 10px;
      padding: 0.25em;
    `;

    useEffect(() => {
      if (Platform.OS === "web") {
        const Quill = require("react-quill");
        require("react-quill/dist/quill.snow.css");
        setReactQuillComponent(() => Quill);
      }
    }, []);

    const editor =
      Platform.OS === "web"
        ? null
        : useEditorBridge({
            avoidIosKeyboard: true,
            initialContent: inputValue,
            editable: true,
            bridgeExtensions: [
              ...(Array.isArray(TenTapStartKit) ? TenTapStartKit : []),
              CodeBridge.configureCSS(customCodeBlockCSS),
            ],
          });

    const content =
      Platform.OS === "web"
        ? null
        : useEditorContent(editor!, { type: "html" });

    useImperativeHandle(ref, () => ({
      blur: () => {
        if (Platform.OS !== "web") {
          editor?.blur();
        }
      },
    }));

    useEffect(() => {
      if (Platform.OS !== "web" && typeof content === "string") {
        setTouched(true);
        setValue(content as string);
      }
    }, [content]);

    return (
      <View>
        {title && <FieldHeader {...props} />}
        <SafeAreaView
          borderWidth={1}
          borderColor={newDesignColors.borderColor}
          py={10}
          px={15}
          borderRadius={15}
        >
          <FormLabel title={label} required={required} />
          <View style={styles.fullScreen}>
            {Platform.OS === "web" && ReactQuillComponent ? (
              <ReactQuillComponent
                theme="snow"
                value={webContent}
                onChange={(value) => {
                  setWebContent(value);
                  setTouched(true);
                  setValue(value);
                }}
                style={{
                  height: 150,
                  borderRadius: 10,
                  backgroundColor: "white",
                  marginTop: 7,
                }}
              />
            ) : Platform.OS !== "web" ? (
              <RichText
                editor={editor!}
                style={{
                  borderRadius: 10,
                  paddingBottom: 20,
                  height: 150,
                }}
              />
            ) : (
              <></>
            )}
          </View>
        </SafeAreaView>

        {Platform.OS === "web" ? (
          <View style={styles.toolbarWeb} />
        ) : (
          <KeyboardAvoidingView
            behavior={Platform.OS === "ios" ? "padding" : "height"}
            style={styles.keyboardAvoidingView}
          >
            <Toolbar editor={editor!} />
          </KeyboardAvoidingView>
        )}

        <ErrorMessage<T> {...{ identifier: name as keyof T }} />
      </View>
    );
  }
);

const styles = StyleSheet.create({
  fullScreen: {
    width: "100%",
    minHeight: 200,
    marginBottom: 38,
  },
  keyboardAvoidingView: {
    position: "absolute",
    width: "100%",
    bottom: 0,
    paddingHorizontal: 10,
  },
  toolbarWeb: {
    marginTop: 10,
    paddingHorizontal: 10,
    width: "100%",
  },
});
