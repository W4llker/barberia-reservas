import React from 'react';
import { Pressable, StyleSheet, Text, TextInput, TextInputProps, View, ViewStyle } from 'react-native';
import { colors, radius, spacing } from '@/theme';

export function Button({ title, onPress, variant = 'primary', style, disabled }: {
  title: string; onPress?: () => void; variant?: 'primary' | 'outline' | 'danger'; style?: ViewStyle; disabled?: boolean;
}) {
  const outline = variant !== 'primary';
  const color = variant === 'danger' ? colors.red : colors.navy;
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      style={({ pressed }) => [
        s.btn,
        outline ? { backgroundColor: colors.white, borderWidth: 1.5, borderColor: color } : { backgroundColor: colors.red },
        pressed && { opacity: 0.8 }, disabled && { opacity: 0.5 }, style,
      ]}
    >
      <Text style={[s.btnText, outline && { color }]}>{title}</Text>
    </Pressable>
  );
}

export function Field({ label, ...props }: TextInputProps & { label: string }) {
  return (
    <View style={{ marginBottom: spacing.md }}>
      <Text style={s.label}>{label}</Text>
      <TextInput placeholderTextColor={colors.mid} style={s.input} {...props} />
    </View>
  );
}

export function Select({ label, value, onPress }: { label: string; value: string; onPress?: () => void }) {
  return (
    <View style={{ marginBottom: spacing.md }}>
      <Text style={s.label}>{label}</Text>
      <Pressable onPress={onPress} style={[s.input, s.row]}>
        <Text style={{ color: colors.dark, fontSize: 14 }}>{value}</Text>
        <Text style={{ color: colors.mid }}>▼</Text>
      </Pressable>
    </View>
  );
}

export function Chip({ text, color }: { text: string; color: string }) {
  return (
    <View style={[s.chip, { backgroundColor: color }]}>
      <Text style={s.chipText}>{text}</Text>
    </View>
  );
}

export function Caption({ children }: { children: React.ReactNode }) {
  return <Text style={s.caption}>{children}</Text>;
}

const s = StyleSheet.create({
  btn: { height: 46, borderRadius: radius.md, alignItems: 'center', justifyContent: 'center' },
  btnText: { color: colors.white, fontWeight: '700', fontSize: 14 },
  label: { color: colors.mid, fontSize: 11, marginBottom: 4 },
  input: { height: 42, borderRadius: radius.sm, backgroundColor: colors.light, borderWidth: 1, borderColor: colors.border, paddingHorizontal: 12, fontSize: 14, color: colors.dark, justifyContent: 'center' },
  row: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  chip: { paddingHorizontal: 8, height: 18, borderRadius: 9, alignItems: 'center', justifyContent: 'center' },
  chipText: { color: colors.white, fontSize: 10, fontWeight: '700' },
  caption: { color: colors.mid, fontSize: 10, textAlign: 'center', marginTop: spacing.md },
});
