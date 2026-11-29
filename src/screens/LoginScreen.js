import React, { useState } from 'react';
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, Text, View } from 'react-native';
import { useApp } from '../AppContext';
import { api, getApiBase, saveApiBase } from '../api';
import { Button, Card, ErrorBox, Field, Muted } from '../ui';
import { colors } from '../theme';

export default function LoginScreen() {
  const { login, register } = useApp();
  const [tab, setTab] = useState('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');



  const submit = async () => {
    setError('');
    if (!email.trim() || !password.trim()) {
      setError('Please enter your email address and password!');
      return;
    }
    setLoading(true);
    try {
      if (tab === 'register') {
        await register({ name: name.trim(), email: email.trim(), password, phone: phone.trim() });
      } else {
        await login({ email: email.trim(), password });
      }
    } catch (e) {
      setError(e.message);
      setLoading(false);
    }
  };

  
  return (
    <KeyboardAvoidingView style={{ flex: 1, backgroundColor: colors.primary }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView contentContainerStyle={{ flexGrow: 1, justifyContent: 'center', padding: 20 }} keyboardShouldPersistTaps="handled">
        <View style={{ alignItems: 'center', marginBottom: 22 }}>
          <Text style={{ fontSize: 56 }}>🚗</Text>
          <Text style={{ color: '#fff', fontSize: 30, fontWeight: '900' }}>SmartRide</Text>
          <Text style={{ color: '#dbeafe', marginTop: 2 }}>Smart Car & Bike Booking</Text>
        </View>

        <Card style={{ padding: 20 }}>
          <View style={{ flexDirection: 'row', marginBottom: 18, borderBottomWidth: 2, borderBottomColor: colors.border }}>
            {['login', 'register'].map((t) => (
              <Pressable key={t} onPress={() => { setTab(t); setError(''); }} style={{ flex: 1, paddingVertical: 10, alignItems: 'center', borderBottomWidth: 3, borderBottomColor: tab === t ? colors.primary : 'transparent', marginBottom: -2 }}>
                <Text style={{ fontWeight: '800', color: tab === t ? colors.primary : colors.muted }}>{t === 'login' ? 'Login' : 'Register'}</Text>
              </Pressable>
            ))}
          </View>

          <ErrorBox>{error}</ErrorBox>

          {tab === 'register' && (
            <>
              <Field label="Full Name" placeholder="Enter your full name" value={name} onChangeText={setName} />
              <Field label="Mobile Number" placeholder="Enter mobile number" keyboardType="phone-pad" value={phone} onChangeText={setPhone} />
            </>
          )}
          <Field label="Email Address" placeholder="Enter your email address" autoCapitalize="none" keyboardType="email-address" value={email} onChangeText={setEmail} />
          <Field label="Password" placeholder="Enter your password" secureTextEntry value={password} onChangeText={setPassword} onSubmitEditing={submit} />

          <Button title={tab === 'register' ? 'Create Account  ➔' : 'Login  ➔'} onPress={submit} loading={loading} />
        </Card>

        
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
