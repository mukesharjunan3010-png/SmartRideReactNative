import React, { useEffect, useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { useApp } from '../AppContext';
import { api, mapApiVehicle, money } from '../api';
import { PAYMENT_METHODS } from '../data';
import { Badge, Button, Card, ErrorBox, Field, Muted, Row, Screen, Title } from '../ui';
import { colors } from '../theme';

export default function BookingScreen({ navigation }) {
  const { route, showToast, startRide } = useApp();
  const distance = Number(route.distanceKm) || 0;

  const [vehicles, setVehicles] = useState([]);
  const [selected, setSelected] = useState('mini');
  const [payMode, setPayMode] = useState('CASH');
  const [promoInput, setPromoInput] = useState('');
  const [appliedPromo, setAppliedPromo] = useState('');
  const [promoMsg, setPromoMsg] = useState({ ok: false, text: '' });
  const [loadError, setLoadError] = useState('');
  const [booking, setBooking] = useState(false);

  const load = async (promo = '') => {
    const list = await api.getVehicles({ distanceKm: distance, promoCode: promo });
    setVehicles(list.map(mapApiVehicle));
    setLoadError('');
    return list;
  };

  useEffect(() => {
    load(appliedPromo).catch((e) => setLoadError(e.message));
    api.getSettings().then((s) => s?.defaultPay && setPayMode(s.defaultPay)).catch(() => {});
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const applyPromo = async () => {
    const code = promoInput.trim().toUpperCase();
    try {
      const list = await load(code);
      if (!code) { setAppliedPromo(''); setPromoMsg({ ok: false, text: '' }); return; }
      const bd = list[0]?.fareBreakdown;
      const ok = !!bd?.promoCode;
      setAppliedPromo(ok ? bd.promoCode : '');
      setPromoMsg({ ok, text: `${ok ? '🎉' : '❌'} ${bd?.promoMessage || 'Invalid coupon code.'}` });
    } catch (e) {
      setPromoMsg({ ok: false, text: `❌ ${e.message}` });
    }
  };

  const vehicle = vehicles.find((v) => v.id === selected) || vehicles[0];
  const bd = vehicle?.breakdown;

  const book = async () => {
    setBooking(true);
    try {
      const ride = await api.createRide({
        pickup: route.pickup || 'My Current Location (GPS Pin)',
        drop: route.drop || 'Selected Destination',
        vehicleId: selected,
        distanceKm: distance,
        durationMins: route.durationMins || undefined,
        paymentMode: payMode,
        promoCode: appliedPromo,
      });
      startRide(ride);
      showToast('🚗 Booking Confirmed', `Driver ${ride.driverName} assigned!`);
      navigation.replace('Tracking');
    } catch (e) {
      showToast('❌ Booking failed', e.message);
      setBooking(false);
    }
  };

  return (
    <Screen keyboard>
      <ErrorBox>{loadError}</ErrorBox>

      <Title>Select Ride Type</Title>
      {vehicles.map((v) => {
        const active = selected === v.id;
        return (
          <Pressable key={v.id} onPress={() => setSelected(v.id)}>
            <Card style={{ flexDirection: 'row', alignItems: 'center', gap: 12, padding: 14, borderColor: active ? colors.primary : colors.border, borderWidth: active ? 2 : 1, backgroundColor: active ? colors.info : '#fff' }}>
              <Text style={{ fontSize: 34 }}>{v.icon}</Text>
              <View style={{ flex: 1 }}>
                <Text style={{ fontWeight: '800', fontSize: 16, color: colors.dark }}>{v.name}</Text>
                <Muted>{v.capacity} • {v.eta}</Muted>
                <View style={{ marginTop: 4 }}><Badge tone={active ? 'primary' : 'warning'}>{v.tag}</Badge></View>
              </View>
              <Text style={{ fontWeight: '900', fontSize: 18, color: colors.primary }}>₹{Math.round(Number(v.estimatedFare))}</Text>
            </Card>
          </Pressable>
        );
      })}

      <Title style={{ marginTop: 6 }}>Promo Coupon</Title>
      <Card>
        <View style={{ flexDirection: 'row', gap: 10, alignItems: 'flex-start' }}>
          <View style={{ flex: 1 }}>
            <Field placeholder="SMART50 / FIRST100" autoCapitalize="characters" value={promoInput} onChangeText={setPromoInput} style={{ fontWeight: '700' }} />
          </View>
          <Button title="Apply" small onPress={applyPromo} style={{ marginTop: 6 }} />
        </View>
        {!!promoMsg.text && <Text style={{ color: promoMsg.ok ? colors.success : colors.danger, fontWeight: '600', fontSize: 13 }}>{promoMsg.text}</Text>}
      </Card>

      {bd && (
        <>
          <Title>Fare Summary</Title>
          <Card>
            <Row left={`Base Fare (${vehicle.name})`} right={`₹${money(bd.baseFare)}`} />
            <Row left={`Distance Rate (${distance} km)`} right={`₹${money(bd.distanceFare)}`} />
            <Row left="Platform Fee & Taxes" right={`₹${money(bd.platformFee)}`} />
            {Number(bd.discountAmount) > 0 && (
              <Row left={`Promo Discount (${bd.promoCode})`} right={`-₹${money(bd.discountAmount)}`} color="#10b981" />
            )}
            <View style={{ borderTopWidth: 2, borderTopColor: colors.border, borderStyle: 'dashed', marginTop: 8, paddingTop: 8 }}>
              <Row left="Total Fare" right={`₹${money(bd.totalFare)}`} bold color={colors.primary} />
            </View>
          </Card>
        </>
      )}

      <Title>Payment Method</Title>
      {PAYMENT_METHODS.map((m) => {
        const active = payMode === m.id;
        return (
          <Pressable key={m.id} onPress={() => setPayMode(m.id)}>
            <Card style={{ flexDirection: 'row', alignItems: 'center', gap: 12, padding: 14, borderColor: active ? colors.primary : colors.border, borderWidth: active ? 2 : 1, backgroundColor: active ? colors.info : '#fff' }}>
              <Text style={{ fontSize: 28 }}>{m.icon}</Text>
              <View>
                <Text style={{ fontWeight: '800', color: colors.dark }}>{m.title}</Text>
                <Muted>{m.sub}</Muted>
              </View>
            </Card>
          </Pressable>
        );
      })}

      <Button title="Confirm & Book  ➔" onPress={book} loading={booking} disabled={!bd} style={{ marginTop: 4 }} />
    </Screen>
  );
}
