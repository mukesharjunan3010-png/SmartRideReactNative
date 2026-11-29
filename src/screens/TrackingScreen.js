import React, { useEffect, useRef, useState } from 'react';
import { Alert, Animated, Text, View } from 'react-native';
import { useApp } from '../AppContext';
import { api } from '../api';
import { Badge, Button, Card, Muted, Screen } from '../ui';
import { colors } from '../theme';

const STAGES = ['Driver Assigned', 'Driver Arrived', 'Trip Started', 'Ride Completed'];
const LIVE = [
  'Driver assigned & on the way',
  'Driver arrived at pickup point',
  'Trip started – heading to destination',
  'Ride completed safely!',
];
const PROGRESS = [0.25, 0.5, 0.75, 1];
const NEXT_LABEL = ['Driver Arrived', 'Start Trip', 'Complete Ride'];

export default function TrackingScreen({ navigation }) {
  const { activeRide, setActiveRide, syncRide, showToast, refreshRides } = useApp();
  const [busy, setBusy] = useState(false);

  // map animation
  const [mapW, setMapW] = useState(0);
  const x = useRef(new Animated.Value(0)).current;

  const stage = Math.min(Math.max(Number(activeRide?.stage) || 0, 0), 3);
  const ratio = PROGRESS[stage];

  useEffect(() => {
    if (!activeRide) navigation.reset({ index: 0, routes: [{ name: 'Main' }] });
  }, [activeRide, navigation]);

  useEffect(() => {
    Animated.timing(x, { toValue: ratio * Math.max(0, mapW - 48), duration: 700, useNativeDriver: true }).start();
  }, [ratio, mapW, x]);

  if (!activeRide) return null;

  const total = Number(activeRide.distance) || 10;
  const covered = (total * ratio).toFixed(1);
  const remaining = Math.max(0, total - Number(covered)).toFixed(1);
  const eta = Math.max(1, Math.round(total * 2.2 * (1 - ratio)));

  const advance = async () => {
    if (stage >= 3 || busy) return;
    const next = stage + 1;
    setBusy(true);
    try {
      const updated = await api.setRideStage(activeRide.id, next);
      setActiveRide(updated);
      syncRide(updated);
      if (next === 1) showToast('📍 Driver Arrived', `Share OTP: ${activeRide.otp}`);
      if (next === 2) showToast('🚀 Trip Started', 'Driving to destination!');
      if (next === 3) {
        showToast('🏁 Safe Arrival', 'Ride complete!');
        refreshRides();
      }
    } catch (e) {
      showToast('❌ Could not update ride', e.message);
    } finally {
      setBusy(false);
    }
  };

  const cancel = () => {
    Alert.alert('Cancel ride?', 'Are you sure you want to cancel this ride?', [
      { text: 'No', style: 'cancel' },
      {
        text: 'Yes, cancel',
        style: 'destructive',
        onPress: async () => {
          try {
            const cancelled = await api.cancelRide(activeRide.id);
            syncRide(cancelled);
            setActiveRide(null);
            showToast('❌ Cancelled', 'Your ride has been cancelled.');
          } catch (e) {
            showToast('❌ Could not cancel', e.message);
          }
        },
      },
    ]);
  };

  const goPayment = () => {
    if (stage < 3) {
      showToast('⏳ Ride in progress', 'Complete the ride before payment.');
      return;
    }
    navigation.navigate('Payment');
  };

  return (
    <Screen>
      {/* stepper */}
      <Card>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
          {STAGES.map((title, i) => {
            const done = stage > i;
            const active = stage === i;
            return (
              <View key={title} style={{ flex: 1, alignItems: 'center' }}>
                <View style={{ width: 34, height: 34, borderRadius: 17, alignItems: 'center', justifyContent: 'center', backgroundColor: done ? colors.success : active ? colors.primary : '#e2e8f0' }}>
                  <Text style={{ color: done || active ? '#fff' : colors.muted, fontWeight: '800' }}>{done ? '✓' : i + 1}</Text>
                </View>
                <Text style={{ fontSize: 10.5, textAlign: 'center', marginTop: 6, fontWeight: active ? '800' : '500', color: active ? colors.primary : colors.muted }}>{title}</Text>
              </View>
            );
          })}
        </View>
      </Card>

      {/* live state + OTP */}
      <Card style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
        <View style={{ flex: 1, paddingRight: 10 }}>
          <Muted style={{ fontWeight: '700' }}>LIVE STATE</Muted>
          <Text style={{ fontWeight: '900', fontSize: 17, color: colors.dark, marginTop: 2 }}>{LIVE[stage]}</Text>
        </View>
        <View style={{ backgroundColor: colors.dark, borderRadius: 12, paddingHorizontal: 14, paddingVertical: 8, alignItems: 'center' }}>
          <Text style={{ color: '#94a3b8', fontSize: 11 }}>Ride OTP</Text>
          <Text style={{ color: '#fff', fontSize: 24, fontWeight: '900', letterSpacing: 3 }}>{activeRide.otp}</Text>
        </View>
      </Card>

      {/* map */}
      <Card style={{ padding: 0, overflow: 'hidden' }}>
        <View onLayout={(e) => setMapW(e.nativeEvent.layout.width)} style={{ height: 150, backgroundColor: '#f1f5f9', justifyContent: 'center', paddingHorizontal: 24 }}>
          <View style={{ height: 6, borderRadius: 3, backgroundColor: 'rgba(37,99,235,0.25)' }} />
          <View style={{ position: 'absolute', left: 24, top: 22 }}><Text style={{ fontSize: 12, fontWeight: '800', color: '#065f46' }}>🟢 Pickup</Text></View>
          <View style={{ position: 'absolute', right: 24, top: 22 }}><Text style={{ fontSize: 12, fontWeight: '800', color: '#991b1b' }}>🔴 Drop</Text></View>
          <Animated.View style={{ position: 'absolute', left: 12, top: 62, transform: [{ translateX: x }] }}>
            <View style={{ width: 46, height: 46, borderRadius: 23, backgroundColor: 'rgba(37,99,235,0.18)', alignItems: 'center', justifyContent: 'center' }}>
              <Text style={{ fontSize: 26 }}>{activeRide.vehicleIcon || '🚗'}</Text>
            </View>
          </Animated.View>
        </View>
        <View style={{ padding: 14 }}>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: 8 }}>
            <Text style={{ fontWeight: '700' }}>Covered: {covered} km</Text>
            <Text style={{ fontWeight: '700', color: colors.primary }}>Left: {remaining} km (~{eta} min)</Text>
          </View>
          <View style={{ height: 9, borderRadius: 5, backgroundColor: '#dbeafe', overflow: 'hidden' }}>
            <View style={{ height: '100%', width: `${Math.round(ratio * 100)}%`, backgroundColor: colors.primary }} />
          </View>
        </View>
      </Card>

      {/* driver */}
      <Card>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
          <View style={{ width: 54, height: 54, borderRadius: 27, backgroundColor: colors.primary, alignItems: 'center', justifyContent: 'center' }}>
            <Text style={{ fontSize: 26 }}>{activeRide.vehicleIcon || '🚗'}</Text>
          </View>
          <View style={{ flex: 1 }}>
            <Text style={{ fontWeight: '800', fontSize: 16 }}>{activeRide.driverName}</Text>
            <Text style={{ color: '#f59e0b', fontWeight: '700', fontSize: 12 }}>★ 4.9 (1,480 rides)</Text>
            <Muted>{activeRide.driverVehicle}</Muted>
          </View>
          <View style={{ backgroundColor: '#fef9c3', borderWidth: 1.5, borderColor: '#facc15', borderRadius: 8, paddingHorizontal: 8, paddingVertical: 4 }}>
            <Text style={{ fontWeight: '800', fontSize: 12 }}>{activeRide.driverPlate}</Text>
          </View>
        </View>
        <View style={{ flexDirection: 'row', gap: 10, marginTop: 14 }}>
          <Button small variant="outline" title="📞 Call" style={{ flex: 1 }} onPress={() => Alert.alert('Calling driver', `Calling ${activeRide.driverName}... (demo)`)} />
          <Button small variant="outline" title="💬 Chat" style={{ flex: 1 }} onPress={() => Alert.alert('Chat', `Chat with ${activeRide.driverName} (demo)`)} />
          <Button small variant="danger" title="🚨 SOS" style={{ flex: 1 }} onPress={() => Alert.alert('🚨 SOS', 'Emergency alert broadcasted! (demo)')} />
        </View>
      </Card>

      {/* trip */}
      <Card>
        <Muted>🟢 {activeRide.pickup}</Muted>
        <Muted style={{ marginTop: 4 }}>🔴 {activeRide.drop}</Muted>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginTop: 10 }}>
          <Badge tone="primary">{activeRide.id}</Badge>
          <Text style={{ fontWeight: '900', color: colors.primary, fontSize: 18 }}>₹{Number(activeRide.fare).toFixed(2)}</Text>
        </View>
      </Card>

      {/* simulation */}
      {stage < 3 && (
        <Card style={{ backgroundColor: colors.warnBg, borderColor: '#fef3c7' }}>
          <Text style={{ fontWeight: '800', color: '#92400e' }}>Ride Progression Simulation</Text>
          <Muted style={{ marginBottom: 10 }}>Advance the stage to complete the ride (demo)</Muted>
          <Button title={`⏩ Next: ${NEXT_LABEL[stage]}`} variant="outline" small onPress={advance} loading={busy} />
        </Card>
      )}

      <View style={{ flexDirection: 'row', gap: 10 }}>
        {stage < 3 && <Button title="❌ Cancel Ride" variant="outline" style={{ flex: 1 }} onPress={cancel} />}
        <Button title="Payment  ➔" style={{ flex: 1 }} onPress={goPayment} />
      </View>
    </Screen>
  );
}
