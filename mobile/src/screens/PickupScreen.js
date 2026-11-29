import React from 'react';
import { Alert, Pressable, Text, View } from 'react-native';
import { useApp } from '../AppContext';
import { POPULAR_DESTINATIONS } from '../data';
import { Button, Card, Field, Muted, Screen, Title } from '../ui';
import { colors } from '../theme';

export default function PickupScreen({ navigation }) {
  const { route, setRoute, showToast } = useApp();
  const { pickup, drop, distanceKm, durationMins } = route;

  const update = (patch) => setRoute((r) => ({ ...r, ...patch }));

  const setDistance = (text) => {
    const clean = text.replace(/[^0-9.]/g, '');
    const num = parseFloat(clean);
    update({
      distanceKm: clean,
      durationMins: Number.isFinite(num) ? Math.max(1, Math.round(num * 2.2)) : 0,
    });
  };

  const next = () => {
    if (!drop.trim()) {
      Alert.alert('Destination needed', 'Please select or enter a destination!');
      return;
    }
    const km = parseFloat(distanceKm);
    if (!Number.isFinite(km) || km <= 0) {
      Alert.alert('Distance needed', 'Please enter the trip distance in km.');
      return;
    }
    if (!pickup.trim()) update({ pickup: 'My Current Location (GPS Pin)' });
    update({ distanceKm: km, durationMins: Math.max(1, Math.round(km * 2.2)) });
    showToast('✅ Route Confirmed', `Heading to ${drop}`);
    navigation.navigate('Booking');
  };

  return (
    <Screen keyboard>
      <Card>
        <Field label="🟢 Pickup" placeholder="Enter pickup location" value={pickup} onChangeText={(t) => update({ pickup: t })} />
        <View style={{ flexDirection: 'row', gap: 10, marginTop: -4, marginBottom: 14 }}>
          <Button small variant="outline" title="🎯 Auto-Locate" onPress={() => { update({ pickup: 'My Current Location (GPS Pin)' }); showToast('📍 GPS Located', 'Pickup set to your current spot'); }} />
          <Button small variant="outline" title="⇅ Swap" onPress={() => update({ pickup: drop, drop: pickup })} />
        </View>
        <Field label="🔴 Destination" placeholder="Enter destination" value={drop} onChangeText={(t) => update({ drop: t })} />
        <Field label="Distance (km)" placeholder="e.g. 8.5" keyboardType="decimal-pad" value={String(distanceKm)} onChangeText={setDistance} />
      </Card>

      <Title>Popular Destinations</Title>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 16 }}>
        {POPULAR_DESTINATIONS.map((p) => (
          <Pressable
            key={p.short}
            onPress={() => { update({ drop: p.name, distanceKm: p.dist, durationMins: Math.round(p.dist * 2.2) }); showToast('📍 Selected', p.name); }}
            style={{ backgroundColor: drop === p.name ? '#dbeafe' : '#fff', borderWidth: 1, borderColor: drop === p.name ? colors.primary : colors.border, borderRadius: 999, paddingHorizontal: 14, paddingVertical: 9 }}
          >
            <Text style={{ fontWeight: '700', color: colors.text }}>📍 {p.short}</Text>
          </Pressable>
        ))}
      </View>

      <Title>Route Preview</Title>
      <Card>
        <View style={{ flexDirection: 'row', alignItems: 'center' }}>
          <View style={{ alignItems: 'center', marginRight: 14 }}>
            <View style={{ width: 14, height: 14, borderRadius: 7, backgroundColor: '#10b981' }} />
            <View style={{ width: 3, height: 44, backgroundColor: colors.primary, opacity: 0.35, marginVertical: 3 }} />
            <View style={{ width: 14, height: 14, borderRadius: 7, backgroundColor: '#ef4444' }} />
          </View>
          <View style={{ flex: 1, gap: 22 }}>
            <Text numberOfLines={1} style={{ fontWeight: '700', color: colors.text }}>{pickup || 'My Current Location (GPS Pin)'}</Text>
            <Text numberOfLines={1} style={{ fontWeight: '700', color: colors.text }}>{drop || 'Enter destination'}</Text>
          </View>
        </View>
        {!!drop && (
          <Muted style={{ marginTop: 12, fontWeight: '700' }}>
            Distance: {distanceKm} km • ~{durationMins} mins
          </Muted>
        )}
      </Card>

      <Button title="Proceed to Select Vehicle  ➔" onPress={next} />
    </Screen>
  );
}
