import React, {
  memo,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import {
  Pressable,
  StyleSheet,
  Text,
  View,
  type StyleProp,
  type TextStyle,
  type ViewStyle,
} from 'react-native';

import {
  searchAddressSuggestions,
  type AddressSuggestion,
} from '../../../services/addressAutocomplete';
import { fonts, fontSize, radius, spacing } from '../../../theme/tokens';
import { useThemeColors } from '../../../theme/useThemeColors';
import { TextField } from '../TextField';

export interface AddressAutocompleteFieldProps {
  label?: string;
  placeholder?: string;
  value: string;
  error?: string;
  onChangeText: (text: string) => void;
  onSelectSuggestion: (suggestion: AddressSuggestion) => void;
  fetchSuggestions?: (query: string) => Promise<AddressSuggestion[]>;
  debounceMs?: number;
  containerStyle?: StyleProp<ViewStyle>;
  testID?: string;
}

/**
 * Champ d'adresse avec autocomplétion (BAN) qui renvoie adresse, code postal, ville et GPS.
 */
export const AddressAutocompleteField = memo<AddressAutocompleteFieldProps>(
  ({
    label = 'Adresse ou intitulé',
    placeholder = 'Ex : 14 rue de la Paix, Lyon',
    value,
    error,
    onChangeText,
    onSelectSuggestion,
    fetchSuggestions = searchAddressSuggestions,
    debounceMs = 250,
    containerStyle,
    testID = 'address-autocomplete',
  }) => {
    const colors = useThemeColors();
    const [suggestions, setSuggestions] = useState<AddressSuggestion[]>([]);
    const [isOpen, setIsOpen] = useState(false);
    const skipNextSearchRef = useRef(false);

    useEffect(() => {
      if (skipNextSearchRef.current) {
        skipNextSearchRef.current = false;
        return;
      }
      const trimmed = value.trim();
      if (trimmed.length < 3) {
        setSuggestions([]);
        setIsOpen(false);
        return;
      }

      let cancelled = false;
      const timer = setTimeout(async () => {
        try {
          const items = await fetchSuggestions(trimmed);
          if (!cancelled) {
            setSuggestions(items);
            setIsOpen(items.length > 0);
          }
        } catch {
          if (!cancelled) {
            setSuggestions([]);
            setIsOpen(false);
          }
        }
      }, debounceMs);

      return () => {
        cancelled = true;
        clearTimeout(timer);
      };
    }, [debounceMs, fetchSuggestions, value]);

    const handleSelect = useCallback(
      (item: AddressSuggestion) => {
        skipNextSearchRef.current = true;
        setSuggestions([]);
        setIsOpen(false);
        onChangeText(item.street);
        onSelectSuggestion(item);
      },
      [onChangeText, onSelectSuggestion],
    );

    const dropdownStyle = useMemo<ViewStyle[]>(
      () => [
        styles.dropdown,
        { backgroundColor: colors.papier, borderColor: colors.trait },
      ],
      [colors.papier, colors.trait],
    );
    const itemBorderStyle = useMemo<ViewStyle>(
      () => ({ borderBottomColor: colors.trait }),
      [colors.trait],
    );
    const labelStyle = useMemo<TextStyle[]>(
      () => [styles.suggestionLabel, { color: colors.ardoise }],
      [colors.ardoise],
    );
    const metaStyle = useMemo<TextStyle[]>(
      () => [styles.suggestionMeta, { color: colors.muted }],
      [colors.muted],
    );

    return (
      <View style={containerStyle}>
        <TextField
          testID={testID}
          label={label}
          placeholder={placeholder}
          value={value}
          onChangeText={onChangeText}
          error={error}
        />
        {isOpen && suggestions.length > 0 ? (
          <View testID={`${testID}-dropdown`} style={dropdownStyle}>
            {suggestions.map((item, index) => (
              <Pressable
                key={item.id}
                testID={`${testID}-option-${index}`}
                onPress={() => handleSelect(item)}
                style={[
                  styles.option,
                  index < suggestions.length - 1 && styles.optionBorder,
                  index < suggestions.length - 1 && itemBorderStyle,
                ]}
              >
                <Text style={labelStyle}>{item.street}</Text>
                <Text style={metaStyle}>
                  {[item.postalCode, item.city].filter(Boolean).join(' ')}
                </Text>
              </Pressable>
            ))}
          </View>
        ) : null}
      </View>
    );
  },
);

AddressAutocompleteField.displayName = 'AddressAutocompleteField';

const styles = StyleSheet.create({
  dropdown: {
    marginTop: 4,
    borderWidth: 1,
    borderRadius: radius.md,
    overflow: 'hidden',
  },
  option: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
  },
  optionBorder: {
    borderBottomWidth: 1,
  },
  suggestionLabel: {
    fontFamily: fonts.body,
    fontSize: fontSize.body,
    fontWeight: '600',
  },
  suggestionMeta: {
    fontFamily: fonts.body,
    fontSize: fontSize.info,
    marginTop: 2,
  },
});
