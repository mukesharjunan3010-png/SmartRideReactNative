import React from 'react';
import { Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useApp } from './AppContext';
import { colors, shadow } from './theme';

export default function ToastHost() {
  const { toast } = useApp();
  const insets = useSafeAreaInsets();
  if (!toast) return null;
  return (
    <View pointerEvents="none" style={{ position: 'absolute', top: insets.top + 8, left: 16, right: 16, zIndex: 999 }}>
      <View style={{ backgroundColor: '#fff', borderRadius: 14, padding: 14, borderWidth: 1, borderColor: colors.border, flexDirection: 'row', gap: 10, alignItems: 'center', ...shadow }}>
        <Text style={{ fontSize: 22 }}>🔔</Text>
        <View style={{ flex: 1 }}>
          <Text style={{ fontWeight: '800', color: colors.dark }}>{toast.title}</Text>
          {!!toast.message && <Text style={{ color: colors.muted, fontSize: 13 }}>{toast.message}</Text>}
        </View>
      </View>
    </View>
  );
}
