// Pantalla 5 — Mi cuenta. GET /auth/me, POST /auth/logout (revoca el token → vuelve a Login).
import React from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useAuth } from '@/auth';
import { Button, Caption } from '@/components/ui';
import { colors, radius } from '@/theme';

const ITEMS = ['Mis datos', 'Sucursal preferida: Providencia', 'Notificaciones', 'Acerca de la app · v0.1.0'];

export default function Cuenta() {
  const { usuario, logout } = useAuth();
  const iniciales = (usuario?.nombre ?? '?').split(' ').map((p) => p[0]).slice(0, 2).join('').toUpperCase();
  return (
    <ScrollView style={{ backgroundColor: colors.white }} contentContainerStyle={{ padding: 16, alignItems: 'stretch' }}>
      <View style={s.avatar}><Text style={s.avatarText}>{iniciales}</Text></View>
      <Text style={s.name}>{usuario?.nombre}</Text>
      <Text style={s.email}>{usuario?.email} · Rol: {usuario?.rol}</Text>
      <View style={{ height: 20 }} />
      {ITEMS.map((it) => (
        <Pressable key={it} style={s.item}><Text style={s.itemText}>{it}</Text><Text style={{ color: colors.mid, fontSize: 18 }}>›</Text></Pressable>
      ))}
      <View style={{ height: 12 }} />
      <Button title="Cerrar sesión" variant="danger" onPress={logout} />
      <Caption>POST /auth/logout → token revocado</Caption>
    </ScrollView>
  );
}

const s = StyleSheet.create({
  avatar: { width: 72, height: 72, borderRadius: 36, backgroundColor: colors.navy, alignSelf: 'center', alignItems: 'center', justifyContent: 'center', marginTop: 12 },
  avatarText: { color: colors.white, fontSize: 24, fontWeight: '700' },
  name: { textAlign: 'center', fontSize: 18, fontWeight: '700', color: colors.navy, marginTop: 10 },
  email: { textAlign: 'center', fontSize: 12, color: colors.mid, marginTop: 4 },
  item: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', height: 48, paddingHorizontal: 16, borderRadius: radius.md, backgroundColor: colors.light, borderWidth: 1, borderColor: colors.border, marginBottom: 10 },
  itemText: { color: colors.dark, fontSize: 13 },
});
