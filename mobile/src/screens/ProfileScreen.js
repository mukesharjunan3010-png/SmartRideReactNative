import React from 'react';
import { Alert, Text, View } from 'react-native';
import { useApp } from '../AppContext';
import { Button, Card, Muted, Row, Screen } from '../ui';
import { colors } from '../theme';

export default function ProfileScreen() {
  const { user, rides, logout } = useApp();
  const completed = rides.filter((r) => r.status === 'COMPLETED').length;

  const confirmLogout = () =>
    Alert.alert('Logout', 'Do you want to logout?', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Logout', style: 'destructive', onPress: logout },
    ]);

  return (
    <Screen>
      <Card>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 14, marginBottom: 14 }}>
          <View style={{ width: 70, height: 70, borderRadius: 35, backgroundColor: colors.primary, alignItems: 'center', justifyContent: 'center' }}>
            <Text style={{ color: '#fff', fontSize: 30, fontWeight: '800' }}>{(user?.name || '?').charAt(0).toUpperCase()}</Text>
          </View>
          <View>
            <Text style={{ fontSize: 20, fontWeight: '900', color: colors.dark }}>{user?.name}</Text>
            <Muted>SmartRide Member</Muted>
          </View>
        </View>
        <Row left="Email" right={user?.email} />
        <Row left="Mobile" right={user?.phone || '—'} />
        <Row left="Completed Rides" right={String(completed)} />
      </Card>
      <Button title="🚪 Logout" variant="danger" onPress={confirmLogout} />
    </Screen>
  );
}
