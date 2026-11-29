import React, { useEffect, useState } from 'react';
import { Pressable, Switch, Text, View } from 'react-native';
import { useApp } from '../AppContext';
import { api, getApiBase } from '../api';
import { Button, Card, Muted, Screen } from '../ui';
import { colors } from '../theme';

export default function SettingsScreen() {
  const { showToast } = useApp();
  const [notifications, setNotifications] = useState(true);
  const [sound, setSound] = useState(true);
  const [defaultPay, setDefaultPay] = useState('CASH');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    api.getSettings()
      .then((s) => {
        setNotifications(!!s.notifications);
        setSound(!!s.sound);
        setDefaultPay(s.defaultPay || 'CASH');
      })
      .catch(() => {});
  }, []);

  const save = async () => {
    setSaving(true);
    try {
      await api.updateSettings({ notifications, sound, defaultPay });
      showToast('✅ Saved', 'Settings updated');
    } catch (e) {
      showToast('❌ Save failed', e.message);
    } finally {
      setSaving(false);
    }
  };

  const row = { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: colors.border };

  return (
    <Screen>
      <Card>
        <View style={row}>
          <Text style={{ fontWeight: '700' }}>🔔 Ride Notifications</Text>
          <Switch value={notifications} onValueChange={setNotifications} />
        </View>
        <View style={row}>
          <Text style={{ fontWeight: '700' }}>🔊 Sound Alerts</Text>
          <Switch value={sound} onValueChange={setSound} />
        </View>
        <View style={{ paddingVertical: 12 }}>
          <Text style={{ fontWeight: '700', marginBottom: 10 }}>💳 Default Payment</Text>
          <View style={{ flexDirection: 'row', gap: 8 }}>
            {[['CASH', 'Cash'], ['UPI', 'UPI'], ['CARD', 'Card']].map(([id, label]) => (
              <Pressable key={id} onPress={() => setDefaultPay(id)} style={{ flex: 1, paddingVertical: 10, borderRadius: 10, alignItems: 'center', borderWidth: 1.5, borderColor: defaultPay === id ? colors.primary : colors.border, backgroundColor: defaultPay === id ? colors.info : '#fff' }}>
                <Text style={{ fontWeight: '700', color: defaultPay === id ? colors.primary : colors.text }}>{label}</Text>
              </Pressable>
            ))}
          </View>
        </View>
        <Button title={saving ? 'Saving...' : 'Save Settings'} onPress={save} loading={saving} />
      </Card>
      <Muted style={{ textAlign: 'center' }}>Server: {getApiBase()}</Muted>
    </Screen>
  );
}
