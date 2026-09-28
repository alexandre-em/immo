import React from 'react';
import {
  KeyboardTypeOptions,
  StyleProp,
  StyleSheet,
  Text,
  TextInput,
  View,
  ViewStyle,
} from 'react-native';
import { colors, fonts } from '../theme/tokens';

interface FormFieldProps {
  label: string;
  value: string;
  onChangeText: (value: string) => void;
  placeholder?: string;
  keyboardType?: KeyboardTypeOptions;
  mono?: boolean;
  style?: StyleProp<ViewStyle>;
  onSubmitEditing?: () => void;
}

export function FormField({
  label,
  value,
  onChangeText,
  placeholder,
  keyboardType,
  mono,
  style,
  onSubmitEditing,
}: FormFieldProps) {
  return (
    <View style={style}>
      <Text style={styles.label}>{label}</Text>
      <TextInput
        style={[styles.input, mono && styles.inputMono]}
        value={value}
        onChangeText={onChangeText}
        keyboardType={keyboardType}
        placeholder={placeholder}
        placeholderTextColor="#9AA1AC"
        onSubmitEditing={onSubmitEditing}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  label: {
    fontFamily: fonts.semibold,
    fontSize: 12,
    color: colors.inkMuted,
    marginBottom: 6,
  },
  input: {
    borderWidth: 1,
    borderColor: colors.line,
    borderRadius: 9,
    paddingVertical: 12,
    paddingHorizontal: 14,
    fontSize: 14.5,
    fontFamily: fonts.regular,
    color: colors.ink,
    backgroundColor: colors.surface,
  },
  inputMono: {
    fontFamily: fonts.mono,
    fontSize: 13,
    paddingVertical: 10,
    backgroundColor: colors.bg,
  },
});
