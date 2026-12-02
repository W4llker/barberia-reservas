import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Chip } from './ui';
import { colors, estadoColor, radius } from '@/theme';
import { Reserva } from '@/api/types';
import { formatRango } from '@/utils';

export function ReservaCard({ reserva, onPress }: { reserva: Reserva; onPress?: () => void }) {
  const color = estadoColor[reserva.estado];
  return (
    <Pressable onPress={onPress} style={({ pressed }) => [s.card, pressed && { opacity: 0.85 }]}>
      <View style={[s.bar, { backgroundColor: color }]} />
      <View style={{ flex: 1, paddingLeft: 12 }}>
        <Text style={s.title}>{reserva.servicio.nombre} · {reserva.servicio.duracion_min} min</Text>
        <Text style={s.sub}>Prof. {reserva.profesional.nombre}</Text>
        <Text style={s.date}>{formatRango(reserva.inicio, reserva.fin)}</Text>
      </View>
      <Chip text={capitalize(reserva.estado)} color={color} />
    </Pressable>
  );
}

const capitalize = (t: string) => t.charAt(0).toUpperCase() + t.slice(1);

const s = StyleSheet.create({
  card: { flexDirection: 'row', alignItems: 'flex-start', backgroundColor: colors.white, borderWidth: 1, borderColor: colors.border, borderRadius: radius.md, padding: 12, marginBottom: 10, overflow: 'hidden' },
  bar: { width: 5, alignSelf: 'stretch', marginVertical: -12, borderTopLeftRadius: radius.md, borderBottomLeftRadius: radius.md },
  title: { fontWeight: '700', color: colors.navy, fontSize: 14 },
  sub: { color: colors.dark, fontSize: 12, marginTop: 4 },
  date: { color: colors.mid, fontSize: 12, marginTop: 4 },
});
