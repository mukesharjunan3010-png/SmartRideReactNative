import React from 'react';
import { ActivityIndicator, Pressable, RefreshControl, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { colors, shadow } from './theme';

export function Screen({ children, onRefresh, refreshing = false, style, keyboard = false }) {
  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: colors.bg }}
      contentContainerStyle={[{ padding: 16, paddingBottom: 40 }, style]}
      keyboardShouldPersistTaps={keyboard ? 'handled' : 'never'}
      refreshControl={onRefresh ? <RefreshControl refreshing={refreshing} onRefresh={onRefresh} /> : undefined}
    >
      {children}
    </ScrollView>
  );
}

export function Card({ children, style }) {
  return <View style={[styles.card, style]}>{children}</View>;
}

export function Title({ children, style }) {
  return <Text style={[styles.title, style]}>{children}</Text>;
}

export function Muted({ children, style }) {
  return <Text style={[{ color: colors.muted, fontSize: 13 }, style]}>{children}</Text>;
}

export function Button({ title, onPress, variant = 'primary', loading, disabled, style, small }) {
  const bg = variant === 'primary' ? colors.primary : variant === 'danger' ? colors.danger : 'transparent';
  const fg = variant === 'outline' ? colors.primary : variant === 'ghost' ? colors.muted : '#fff';
  const borderColor = variant === 'outline' ? colors.primary : 'transparent';
  const off = disabled || loading;
  return (
    <Pressable
      onPress={onPress}
      disabled={off}
      style={({ pressed }) => [
        styles.btn,
        small && styles.btnSmall,
        { backgroundColor: bg, borderColor, opacity: off ? 0.55 : pressed ? 0.85 : 1 },
        style,
      ]}
    >
      {loading ? (
        <ActivityIndicator color={fg} />
      ) : (
        <Text style={[styles.btnText, { color: fg }, small && { fontSize: 13 }]}>{title}</Text>
      )}
    </Pressable>
  );
}

export function Field({ label, style, ...props }) {
  return (
    <View style={{ marginBottom: 14 }}>
      {label ? <Text style={styles.label}>{label}</Text> : null}
      <TextInput
        placeholderTextColor="#94a3b8"
        {...props}
        style={[styles.input, style]}
      />
    </View>
  );
}

export function Badge({ children, tone = 'success' }) {
  const map = {
    success: { bg: '#d1fae5', fg: '#065f46' },
    warning: { bg: '#fef3c7', fg: '#92400e' },
    primary: { bg: '#dbeafe', fg: '#1e40af' },
    danger: { bg: '#fee2e2', fg: '#991b1b' },
  };
  const c = map[tone] || map.success;
  return (
    <View style={{ backgroundColor: c.bg, paddingHorizontal: 10, paddingVertical: 4, borderRadius: 999, alignSelf: 'flex-start' }}>
      <Text style={{ color: c.fg, fontSize: 12, fontWeight: '700' }}>{children}</Text>
    </View>
  );
}

export function ErrorBox({ children }) {
  if (!children) return null;
  return (
    <View style={{ backgroundColor: colors.dangerBg, borderColor: colors.dangerBorder, borderWidth: 1, borderRadius: 10, padding: 12, marginBottom: 14 }}>
      <Text style={{ color: '#b91c1c', fontWeight: '600', fontSize: 13 }}>⚠️ {children}</Text>
    </View>
  );
}

export function Row({ left, right, style, bold, color }) {
  return (
    <View style={[{ flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 5 }, style]}>
      <Text style={{ color: color || colors.muted, fontWeight: bold ? '800' : '400', fontSize: bold ? 17 : 14, flexShrink: 1, paddingRight: 8 }}>{left}</Text>
      <Text style={{ color: color || colors.text, fontWeight: bold ? '800' : '600', fontSize: bold ? 17 : 14 }}>{right}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  card: { backgroundColor: colors.card, borderRadius: 16, padding: 16, marginBottom: 14, borderWidth: 1, borderColor: colors.border, ...shadow },
  title: { fontSize: 18, fontWeight: '800', color: colors.dark, marginBottom: 10 },
  btn: { minHeight: 48, borderRadius: 12, paddingHorizontal: 20, alignItems: 'center', justifyContent: 'center', borderWidth: 1.5 },
  btnSmall: { minHeight: 36, paddingHorizontal: 14, borderRadius: 10 },
  btnText: { fontSize: 16, fontWeight: '700' },
  label: { fontSize: 13, fontWeight: '700', color: colors.text, marginBottom: 6 },
  input: { borderWidth: 1, borderColor: colors.border, backgroundColor: '#fff', borderRadius: 12, paddingHorizontal: 14, paddingVertical: 12, fontSize: 16, color: colors.text },
});
