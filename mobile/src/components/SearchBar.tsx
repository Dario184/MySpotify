import React, { useState, useRef } from 'react';
import {
  View, TextInput, TouchableOpacity, Text, StyleSheet,
  ActivityIndicator,
} from 'react-native';
import colors from '../theme/colors';

interface Props {
  onSearch: (q: string) => void;
  loading?: boolean;
  placeholder?: string;
}

export default function SearchBar({ onSearch, loading, placeholder }: Props) {
  const [value, setValue] = useState('');
  const inputRef = useRef<TextInput>(null);

  const submit = () => {
    if (value.trim()) onSearch(value.trim());
  };

  return (
    <View style={styles.wrap}>
      <View style={styles.inputWrap}>
        <Text style={styles.icon}>🔍</Text>
        <TextInput
          ref={inputRef}
          style={styles.input}
          placeholder={placeholder ?? 'Cerca canzoni, artisti, album…'}
          placeholderTextColor={colors.text4}
          value={value}
          onChangeText={setValue}
          onSubmitEditing={submit}
          returnKeyType="search"
          autoCorrect={false}
          autoCapitalize="none"
          editable={!loading}
        />
        {value.length > 0 && (
          <TouchableOpacity onPress={() => setValue('')} hitSlop={8}>
            <Text style={styles.clear}>✕</Text>
          </TouchableOpacity>
        )}
      </View>
      <TouchableOpacity
        style={[styles.btn, (loading || !value.trim()) && styles.btnDisabled]}
        onPress={submit}
        disabled={loading || !value.trim()}
        activeOpacity={0.8}
      >
        {loading
          ? <ActivityIndicator size="small" color="#000" />
          : <Text style={styles.btnText}>Cerca</Text>
        }
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { flexDirection: 'row', gap: 8 },

  inputWrap: {
    flex: 1,
    flexDirection: 'row', alignItems: 'center',
    backgroundColor: colors.bgCard,
    borderRadius: 24, paddingHorizontal: 14,
    borderWidth: 1, borderColor: colors.border,
    height: 44,
  },
  icon:  { fontSize: 13, color: colors.text4, marginRight: 8 },
  input: { flex: 1, color: colors.text1, fontSize: 14 },
  clear: { color: colors.text3, fontSize: 12, paddingLeft: 8 },

  btn: {
    backgroundColor: colors.accent,
    paddingHorizontal: 18, height: 44,
    borderRadius: 24, alignItems: 'center', justifyContent: 'center',
  },
  btnDisabled: { opacity: 0.5 },
  btnText:     { color: '#000', fontWeight: '700', fontSize: 13 },
});
