import React, { useState } from 'react';
import { Text, View } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { useApp } from '../AppContext';
import { api } from '../api';
import { Badge, Button, Card, Muted, Screen, Title } from '../ui';
import { colors } from '../theme';

export default function HistoryScreen({ navigation }) {
  const { rides, refreshRides, startRide, showToast } = useApp();
  const [refreshing, setRefreshing] = useState(false);
  const [busyId, setBusyId] = useState(null);

  // refresh whenever this tab is opened
  useFocusEffect(
    React.useCallback(() => {
      refreshRides();
    }, [refreshRides])
  );

  const onRefresh = async () => {
    setRefreshing(true);
    await refreshRides();
    setRefreshing(false);
  };

  const active = rides.filter((r) => r.status !== 'CANCELLED');
  const total = active.reduce((s, r) => s + (Number(r.fare) || 0), 0);

  const rebook = async (ride) => {
    setBusyId(ride.id);
    try {
      const created = await api.createRide({
        pickup: ride.pickup,
        drop: ride.drop,
        vehicleId: ride.vehicleId,
        distanceKm: Number(ride.distance) || 10,
        paymentMode: 'CASH',
      });
      startRide(created);
      showToast('🚗 Vehicle Booked', `${ride.vehicle} booked!`);
      navigation.navigate('Tracking');
    } catch (e) {
      showToast('❌ Booking failed', e.message);
    } finally {
      setBusyId(null);
    }
  };

  const badge = (r) =>
    r.status === 'CANCELLED'
      ? { tone: 'warning', text: 'Cancelled' }
      : r.status === 'ACTIVE'
      ? { tone: 'primary', text: 'Ride in progress' }
      : { tone: 'success', text: r.paymentStatus || r.paymentMode || 'Paid' };

  return (
    <Screen onRefresh={onRefresh} refreshing={refreshing}>
      <View style={{ flexDirection: 'row', gap: 12, marginBottom: 14 }}>
        <View style={{ flex: 1, backgroundColor: colors.info, borderColor: colors.infoBorder, borderWidth: 1, borderRadius: 14, padding: 14 }}>
          <Muted style={{ fontWeight: '700' }}>Rides Booked</Muted>
          <Text style={{ fontSize: 26, fontWeight: '900', color: colors.primary }}>{active.length}</Text>
        </View>
        <View style={{ flex: 1, backgroundColor: '#f0fdf4', borderColor: '#bbf7d0', borderWidth: 1, borderRadius: 14, padding: 14 }}>
          <Muted style={{ fontWeight: '700' }}>Total Fare</Muted>
          <Text style={{ fontSize: 26, fontWeight: '900', color: '#15803d' }}>₹{total.toFixed(0)}</Text>
        </View>
      </View>

      <Title>Ride History</Title>
      {rides.length === 0 ? (
        <Card><Muted style={{ textAlign: 'center' }}>No past rides found.</Muted></Card>
      ) : (
        rides.map((r) => {
          const b = badge(r);
          return (
            <Card key={r.id} style={{ padding: 14 }}>
              <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
                <Text style={{ fontWeight: '800', color: colors.dark, flex: 1 }}>{r.vehicleIcon || '🚗'} {r.vehicle}</Text>
                <Text style={{ fontWeight: '900', fontSize: 18, color: colors.primary }}>₹{Number(r.fare).toFixed(2)}</Text>
              </View>
              <Muted style={{ marginBottom: 6 }}>{r.id} • {r.date}</Muted>
              <Text style={{ color: colors.text, fontSize: 13 }}>🟢 {r.pickup}</Text>
              <Text style={{ color: colors.text, fontSize: 13, marginTop: 2 }}>🔴 {r.drop}</Text>
              <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 10 }}>
                <Badge tone={b.tone}>{b.text}</Badge>
                <Button small variant="outline" title="🔄 Rebook" onPress={() => rebook(r)} loading={busyId === r.id} disabled={!!busyId} />
              </View>
            </Card>
          );
        })
      )}
    </Screen>
  );
}
