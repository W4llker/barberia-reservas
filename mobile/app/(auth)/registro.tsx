// Registro de cliente. POST /auth/registro (rol: cliente), luego vuelve al inicio de sesión.
import { aviso } from '@/alert';
import { useRouter } from 'expo-router';
import React, { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { api } from '@/api/client';
import { Button, Caption, Field } from '@/components/ui';
import { colors } from '@/theme';

export default function Registro() {
  const router = useRouter();
  const [nombre, setNombre] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  const crear = async () => {
    try {
      await api.registro(nombre.trim(), email.trim(), password);
      aviso('Cuenta creada', 'Ahora puedes iniciar sesión.', [{ text: 'OK', onPress: () => router.back() }]);
    } catch { aviso('No se pudo registrar', 'Revisa los datos ingresados.'); }
  };

  return (
    <View style={s.container}>
      <Field label="Nombre" value={nombre} onChangeText={setNombre} />
      <Field label="Correo electrónico" value={email} onChangeText={setEmail} autoCapitalize="none" keyboardType="email-address" />
      <Field label="Contraseña" value={password} onChangeText={setPassword} secureTextEntry />
      <Button title="Crear cuenta" onPress={crear} disabled={!nombre || !email || password.length < 6} />
      <Caption>POST /auth/registro · rol: cliente</Caption>
    </View>
  );
}
const s = StyleSheet.create({ container: { flex: 1, backgroundColor: colors.white, padding: 20, paddingTop: 30 } });
