import React, { useEffect, useRef, useState } from 'react';
import { Share, Text, View } from 'react-native';
import { useApp } from '../AppContext';
import { api, money } from '../api';
import { Badge, Button, Card, ErrorBox, Muted, Row, Screen } from '../ui';
import { colors } from '../theme';

const MODE = {
  'Cash on Hand': { icon: '💵', title: 'Cash on Hand • Paid to Driver', label: 'Total Cash Collected' },
  UPI: { icon: '📱', title: 'UPI / QR • Paid Online', label: 'Total Amount Paid' },
  CARD: { icon: '💳', title: 'Card • Paid Online', label: 'Total Amount Paid' },
};

export default function PaymentScreen({ navigation }) {
  const { activeRide, syncRide, setActiveRide } = useApp();
  const [payment, setPayment] = useState(null);
  const [error, setError] = useState('');
  const requested = useRef(false);

  // Record payment in DB (POST /api/payments/) -> invoice number
  useEffect(() => {
    if (!activeRide || requested.current) return;
    requested.current = true;
    api
      .createPayment({ rideId: activeRide.id, method: activeRide.paymentMode, amount: activeRide.fare })
      .then((res) => {
        setPayment(res.payment);
        syncRide(res.ride);
      })
      .catch((e) => setError(e.message));
  }, [activeRide, syncRide]);

  if (!activeRide) return null;

  const info = MODE[activeRide.paymentMode] || MODE['Cash on Hand'];
  const discount = Number(activeRide.discountAmount) || 0;
  const paidAt = payment?.paid_at ? new Date(payment.paid_at).toLocaleString() : '';

  const shareInvoice = () =>
    Share.share({
      message:
        `SmartRide Invoice\n` +
        `Ride: ${activeRide.id}\n` +
        (payment ? `Invoice No: ${payment.invoice_number}\n` : '') +
        `${activeRide.pickup} → ${activeRide.drop}\n` +
        `Vehicle: ${activeRide.vehicle} (${Number(activeRide.distance)} km)\n` +
        `Paid via: ${activeRide.paymentMode}\n` +
        `Total: ₹${money(activeRide.fare)}`,
    });

  const done = () => {
    setActiveRide(null);
    navigation.reset({ index: 0, routes: [{ name: 'Main', params: { screen: 'History' } }] });
  };

  return (
    <Screen>
      <ErrorBox>{error ? `Payment could not be recorded: ${error}` : ''}</ErrorBox>

      <Card style={{ backgroundColor: colors.successBg, borderColor: colors.successBorder }}>
        <Muted style={{ color: '#065f46', fontWeight: '800' }}>PAYMENT SETTLEMENT</Muted>
        <Text style={{ fontSize: 20, fontWeight: '900', color: '#065f46', marginVertical: 4 }}>{info.icon} {info.title}</Text>
        <Text style={{ color: '#047857' }}>{info.label}: <Text style={{ fontWeight: '800' }}>₹{money(activeRide.fare)}</Text></Text>
        <View style={{ marginTop: 10 }}>
          <Badge>{payment ? `Payment ${payment.status === 'VERIFIED' ? 'Verified' : payment.status}` : 'Processing...'}</Badge>
        </View>
      </Card>

      <Card>
        <Text style={{ fontSize: 18, fontWeight: '900', color: colors.primary }}>SmartRide Technologies Pvt Ltd</Text>
        <Muted>GSTIN: 33AABCS1429E1Z8 • Tax Invoice</Muted>
        <Muted>Reference: {activeRide.id}</Muted>
        {payment && <Muted>Invoice: {payment.invoice_number}</Muted>}
        {!!paidAt && <Muted>{paidAt}</Muted>}

        <View style={{ height: 1, backgroundColor: colors.border, marginVertical: 12 }} />

        <Row left={`Base Fare (${activeRide.vehicle})`} right={`₹${money(activeRide.baseFare)}`} />
        <Row left={`Distance Fare (${Number(activeRide.distance)} km)`} right={`₹${money(activeRide.distanceFare)}`} />
        <Row left="Platform Fee & GST" right={`₹${money(activeRide.platformFee)}`} />
        {discount > 0 && <Row left={`Promo Discount (${activeRide.promoCode})`} right={`-₹${money(discount)}`} color="#059669" />}
        <View style={{ borderTopWidth: 2, borderTopColor: colors.border, marginTop: 8, paddingTop: 8 }}>
          <Row left={`Total Paid (${activeRide.paymentMode})`} right={`₹${money(activeRide.fare)}`} bold color={colors.primary} />
        </View>
      </Card>

      <View style={{ flexDirection: 'row', gap: 10 }}>
        <Button title="📤 Share Invoice" variant="outline" style={{ flex: 1 }} onPress={shareInvoice} />
        <Button title="Done  ➔" style={{ flex: 1 }} onPress={done} />
      </View>
    </Screen>
  );
}
