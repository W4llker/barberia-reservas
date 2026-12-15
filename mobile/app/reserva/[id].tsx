// Pantalla 4 — Detalle / confirmación. GET, PATCH (reagendar) y DELETE (cancelar = cambio de estado).
import { aviso } from '@/alert';
import { useLocalSearchParams, useRouter } from 'expo-router';
import React, { useEffect, useState } from 'react';
import { ActivityIndicator, ScrollView, StyleSheet, Text, View } from 'react-native';
import { api } from '@/api/client';
import { Reserva } from '@/api/types';
import { Button, Caption } from '@/components/ui';
import { colors, radius } from '@/theme';
import { clp, formatFechaLarga, formatHora } from '@/utils';

export default function DetalleReserva() {
  const { id, creada } = useLocalSearchParams<{ id: string; creada?: string }>();
  const router = useRouter();
  const [r, setR] = useState<Reserva>();

  useEffect(() => { api.reserva(Number(id)).then(setR).catch(() => router.back()); }, [id]);
  if (!r) return <ActivityIndicator style={{ marginTop: 40 }} color={colors.red} />;

  const cancelar = () => aviso('Cancelar reserva', 'La reserva quedará como cancelada y liberará el horario.', [
    { text: 'Volver', style: 'cancel' },
    { text: 'Cancelar reserva', style: 'destructive', onPress: async () => { await api.cancelar(r.id); router.replace('/(tabs)'); } },
  ]);
  const reagendar = () => aviso('Reagendar', 'Pendiente: abrirá Nueva reserva con los datos precargados.');

  const filas: [string, string][] = [
    ['Servicio', `${r.servicio.nombre} (${r.servicio.duracion_min} min)`],
    ['Profesional', r.profesional.nombre],
    ['Fecha', formatFechaLarga(r.inicio)],
    ['Hora', formatHora(r.inicio, r.fin)],
    ['Precio', clp(r.servicio.precio)],
    ['Estado', r.estado.charAt(0).toUpperCase() + r.estado.slice(1)],
    ...(r.notas ? [['Notas', r.notas] as [string, string]] : []),
  ];
  const activa = r.estado === 'pendiente' || r.estado === 'confirmada';

  return (
    <ScrollView style={{ backgroundColor: colors.white }} contentContainerStyle={{ padding: 16 }}>
      {(creada || r.estado === 'confirmada') && (
        <View style={s.banner}>
          <Text style={s.bannerTitle}>✔  {creada ? 'Reserva creada' : 'Reserva confirmada'}</Text>
          <Text style={s.bannerSub}>Te enviaremos un recordatorio 2 h antes</Text>
        </View>
      )}
      {filas.map(([k, v]) => (
        <View key={k} style={s.row}><Text style={s.k}>{k}</Text><Text style={s.v}>{v}</Text></View>
      ))}
      {activa && (
        <View style={s.actions}>
          <Button title="Reagendar" variant="outline" onPress={reagendar} style={{ flex: 1 }} />
          <Button title="Cancelar" variant="danger" onPress={cancelar} style={{ flex: 1 }} />
        </View>
      )}
      <Caption>PATCH /api/reservas/{'{id}'} · DELETE /api/reservas/{'{id}'}</Caption>
    </ScrollView>
  );
}

const s = StyleSheet.create({
  banner: { backgroundColor: colors.greenBg, borderRadius: radius.md, padding: 14, alignItems: 'center', marginBottom: 12 },
  bannerTitle: { color: colors.green, fontWeight: '700', fontSize: 16 },
  bannerSub: { color: colors.dark, fontSize: 11, marginTop: 4 },
  row: { borderBottomWidth: 1, borderBottomColor: colors.grey, paddingVertical: 8 },
  k: { color: colors.mid, fontSize: 11 },
  v: { color: colors.navy, fontSize: 14, fontWeight: '700', marginTop: 2 },
  actions: { flexDirection: 'row', gap: 12, marginTop: 24 },
});
