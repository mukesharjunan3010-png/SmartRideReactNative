import React, { useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { useApp } from '../AppContext';
import { POPULAR_DESTINATIONS } from '../data';
import { Badge, Card, Muted, Screen, Title } from '../ui';
import { colors, shadow } from '../theme';

export default function HomeScreen({ navigation }) {
  const { user, rides, refreshRides, setRoute, resumableRide, setActiveRide } = useApp();
  const [refreshing, setRefreshing] = useState(false);

  const onRefresh = async () => {
    setRefreshing(true);
    await refreshRides();
    setRefreshing(false);
  };

  const pickDestination = (p) => {
    setRoute((r) => ({
      ...r,
      pickup: r.pickup || 'My Current Location (GPS Pin)',
      drop: p.name,
      distanceKm: p.dist,
      durationMins: Math.round(p.dist * 2.2),
    }));
    navigation.navigate('Pickup');
  };

  const resume = () => {
    setActiveRide(resumableRide);
    navigation.navigate('Tracking');
  };

  const recent = rides.slice(0, 3);

  return (
    <Screen onRefresh={onRefresh} refreshing={refreshing}>
      <Text style={{ fontSize: 24, fontWeight: '900', color: colors.dark }}>Welcome, {user?.name}</Text>
      <Muted style={{ marginBottom: 16 }}>Where do you want to go today?</Muted>

      <Pressable onPress={() => navigation.navigate('Pickup')} style={{ backgroundColor: colors.primary, borderRadius: 20, padding: 22, marginBottom: 14, ...shadow }}>
        <Text style={{ fontSize: 44 }}>🚗</Text>
        <Text style={{ color: '#fff', fontSize: 24, fontWeight: '900', marginTop: 6 }}>Book a Ride</Text>
        <Text style={{ color: '#dbeafe', marginTop: 2 }}>Choose pickup & destination  ➔</Text>
      </Pressable>

      {resumableRide && (
        <Pressable onPress={resume}>
          <Card style={{ backgroundColor: colors.warnBg, borderColor: '#fde68a' }}>
            <Text style={{ fontWeight: '800', color: colors.warn }}>📡 You have a ride in progress</Text>
            <Text style={{ color: colors.text, marginTop: 4 }}>{resumableRide.vehicleIcon} {resumableRide.vehicle} → {resumableRide.drop}</Text>
            <Text style={{ color: colors.primary, fontWeight: '800', marginTop: 8 }}>Resume tracking  ➔</Text>
          </Card>
        </Pressable>
      )}

      <Title style={{ marginTop: 6 }}>Popular Destinations</Title>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 18 }}>
        {POPULAR_DESTINATIONS.map((p) => (
          <Pressable key={p.short} onPress={() => pickDestination(p)} style={{ backgroundColor: '#fff', borderWidth: 1, borderColor: colors.border, borderRadius: 999, paddingHorizontal: 14, paddingVertical: 9 }}>
            <Text style={{ fontWeight: '700', color: colors.text }}>📍 {p.short}</Text>
          </Pressable>
        ))}
      </View>

      <Title>Recent Rides</Title>
      {recent.length === 0 ? (
        <Card><Muted>No rides yet. Book your first ride!</Muted></Card>
      ) : (
        recent.map((r) => (
          <Card key={r.id} style={{ padding: 14 }}>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
              <Text style={{ fontWeight: '800', color: colors.dark }}>{r.vehicleIcon} {r.vehicle}</Text>
              <Text style={{ fontWeight: '900', color: colors.primary }}>₹{Number(r.fare).toFixed(2)}</Text>
            </View>
            <Muted style={{ marginTop: 2 }} >🔴 {r.drop}</Muted>
            <View style={{ marginTop: 8 }}>
              <Badge tone={r.status === 'CANCELLED' ? 'warning' : r.status === 'ACTIVE' ? 'primary' : 'success'}>
                {r.status === 'CANCELLED' ? 'Cancelled' : r.status === 'ACTIVE' ? 'In progress' : 'Completed'}
              </Badge>
            </View>
          </Card>
        ))
      )}
    </Screen>
  );
}
