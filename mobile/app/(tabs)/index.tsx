// Pantalla 2 — Mis reservas. GET /api/reservas (el backend filtra por el cliente del token).
import { useFocusEffect, useRouter } from 'expo-router';
import React, { useCallback, useState } from 'react';
import { Pressable, RefreshControl, ScrollView, StyleSheet, Text, View } from 'react-native';
import { api } from '@/api/client';
import { Reserva } from '@/api/types';
import { ReservaCard } from '@/components/ReservaCard';
import { colors } from '@/theme';
import { esFutura } from '@/utils';

export default function MisReservas() {
  const router = useRouter();
  const [reservas, setReservas] = useState<Reserva[]>([]);
  const [cargando, setCargando] = useState(false);

  const cargar = useCallback(async () => {
    setCargando(true);
    try { setReservas(await api.reservas()); } finally { setCargando(false); }
  }, []);
  useFocusEffect(useCallback(() => { cargar(); }, [cargar]));

  const proximas = reservas.filter((r) => esFutura(r.inicio) && r.estado !== 'cancelada');
  const historial = reservas.filter((r) => !proximas.includes(r));

  return (
    <View style={{ flex: 1, backgroundColor: colors.white }}>
      <ScrollView contentContainerStyle={s.list} refreshControl={<RefreshControl refreshing={cargando} onRefresh={cargar} />}>
        <Text style={s.section}>Próximas</Text>
        {proximas.length === 0 && <Text style={s.empty}>No tienes reservas próximas.</Text>}
        {proximas.map((r) => <ReservaCard key={r.id} reserva={r} onPress={() => router.push(`/reserva/${r.id}`)} />)}
        <Text style={s.section}>Historial</Text>
        {historial.map((r) => <ReservaCard key={r.id} reserva={r} onPress={() => router.push(`/reserva/${r.id}`)} />)}
      </ScrollView>
      <Pressable style={s.fab} onPress={() => router.push('/(tabs)/nueva')}>
        <Text style={s.fabText}>+</Text>
      </Pressable>
    </View>
  );
}

const s = StyleSheet.create({
  list: { padding: 16, paddingBottom: 100 },
  section: { fontWeight: '700', color: colors.dark, fontSize: 13, marginBottom: 10, marginTop: 6 },
  empty: { color: colors.mid, fontSize: 12, marginBottom: 12 },
  fab: { position: 'absolute', right: 20, bottom: 24, width: 56, height: 56, borderRadius: 28, backgroundColor: colors.red, alignItems: 'center', justifyContent: 'center', elevation: 4 },
  fabText: { color: colors.white, fontSize: 30, fontWeight: '700', marginTop: -2 },
});
