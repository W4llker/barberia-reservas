// Pantalla 1 — Inicio de sesión. POST /auth/login → token.
import { aviso } from '@/alert';
import { Link } from 'expo-router';
import React, { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useAuth } from '@/auth';
import { Button, Caption, Field } from '@/components/ui';
import { ApiError } from '@/api/types';
import { colors, spacing } from '@/theme';

export default function Login() {
  const { login } = useAuth();
  const [email, setEmail] = useState('cliente@correo.cl');
  const [password, setPassword] = useState('');
  const [enviando, setEnviando] = useState(false);

  const entrar = async () => {
    setEnviando(true);
    try { await login(email.trim(), password); }
    catch (e) {
      // Un solo mensaje para usuario o contraseña incorrectos; 429 = bloqueo por intentos.
      const msg = e instanceof ApiError && e.status === 429 ? 'Demasiados intentos. Espera 10 minutos.' : 'Usuario o contraseña incorrectos';
      aviso('No se pudo iniciar sesión', msg);
    } finally { setEnviando(false); }
  };

  return (
    <View style={s.container}>
      <Text style={s.logo}>✂</Text>
      <Text style={s.title}>Reserva tu hora</Text>
      <Text style={s.subtitle}>Inicia sesión para continuar</Text>
      <View style={{ height: spacing.lg }} />
      <Field label="Correo electrónico" value={email} onChangeText={setEmail} autoCapitalize="none" keyboardType="email-address" />
      <Field label="Contraseña" value={password} onChangeText={setPassword} secureTextEntry />
      <Button title="Iniciar sesión" onPress={entrar} disabled={enviando} />
      <Text style={s.link}>¿No tienes cuenta?  <Link href="/(auth)/registro" style={{ fontWeight: '700' }}>Regístrate</Link></Text>
      <View style={{ flex: 1 }} />
      <Caption>POST /auth/login → token</Caption>
    </View>
  );
}

const s = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.white, padding: 20, paddingTop: 50 },
  logo: { fontSize: 54, color: colors.red, textAlign: 'center' },
  title: { fontSize: 22, fontWeight: '700', color: colors.navy, textAlign: 'center', marginTop: 8 },
  subtitle: { fontSize: 13, color: colors.mid, textAlign: 'center', marginTop: 4 },
  link: { textAlign: 'center', color: colors.navy, fontSize: 12, marginTop: spacing.lg },
});
