// Pantalla 3 — Nueva reserva. GET /api/servicios, GET /api/profesionales, POST /api/reservas (409 si choca).
import { aviso } from '@/alert';
import { useRouter } from 'expo-router';
import React, { useEffect, useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { api } from '@/api/client';
import { ApiError, Profesional, Servicio } from '@/api/types';
import { Button, Caption, Field, Select } from '@/components/ui';
import { colors, radius } from '@/theme';
import { clp, formatFechaLarga } from '@/utils';

const BLOQUES = ['10:00', '10:30', '11:00', '11:30', '15:00', '15:30', '16:00', '16:30', '17:00'];

export default function NuevaReserva() {
  const router = useRouter();
  const [servicios, setServicios] = useState<Servicio[]>([]);
  const [profesionales, setProfesionales] = useState<Profesional[]>([]);
  const [servicio, setServicio] = useState<Servicio>();
  const [profesional, setProfesional] = useState<Profesional>();
  const [fecha, setFecha] = useState(() => { const d = new Date(); d.setDate(d.getDate() + 1); return d.toISOString().slice(0, 10); });
  const [ocupados, setOcupados] = useState<string[]>([]);
  const [hora, setHora] = useState<string>();
  const [notas, setNotas] = useState('');

  useEffect(() => {
    (async () => {
      const [sv, pr] = await Promise.all([api.servicios(), api.profesionales()]);
      setServicios(sv); setProfesionales(pr); setServicio(sv[0]); setProfesional(pr[0]);
    })();
  }, []);
  useEffect(() => { if (profesional) api.horariosOcupados(profesional.id, fecha).then(setOcupados); }, [profesional, fecha]);

  const ciclar = <T extends { id: number }>(lista: T[], actual?: T) => lista[(lista.findIndex((x) => x.id === actual?.id) + 1) % lista.length];
  const cambiarFecha = () => { const d = new Date(fecha + 'T12:00:00'); d.setDate(d.getDate() + 1); setFecha(d.toISOString().slice(0, 10)); };

  const confirmar = async () => {
    if (!servicio || !profesional || !hora) return;
    try {
      const r = await api.crearReserva({ servicio_id: servicio.id, profesional_id: profesional.id, inicio: `${fecha}T${hora}:00`, notas: notas || undefined });
      router.replace(`/reserva/${r.id}?creada=1`);
    } catch (e) {
      if (e instanceof ApiError && e.status === 409) aviso('Horario ocupado', 'Ese bloque ya está reservado con este profesional. Elige otro.');
      else if (e instanceof ApiError && e.status === 422) aviso('Fecha inválida', 'La reserva debe ser en el futuro.');
      else aviso('Error', 'No se pudo crear la reserva.');
    }
  };

  const resumenServicio = useMemo(() => servicio ? `${servicio.nombre} · ${servicio.duracion_min} min · ${clp(servicio.precio)}` : '…', [servicio]);

  return (
    <ScrollView style={{ backgroundColor: colors.white }} contentContainerStyle={{ padding: 20 }}>
      <Select label="Servicio" value={resumenServicio} onPress={() => setServicio(ciclar(servicios, servicio))} />
      <Select label="Profesional" value={profesional?.nombre ?? '…'} onPress={() => setProfesional(ciclar(profesionales, profesional))} />
      <Select label="Fecha" value={formatFechaLarga(fecha + 'T12:00:00')} onPress={cambiarFecha} />
      <Text style={s.label}>Horarios disponibles</Text>
      <View style={s.grid}>
        {BLOQUES.map((b) => {
          const busy = ocupados.includes(b); const sel = hora === b;
          return (
            <Pressable key={b} disabled={busy} onPress={() => setHora(b)}
              style={[s.slot, busy && { backgroundColor: colors.grey }, sel && { backgroundColor: colors.red, borderColor: colors.red }]}>
              <Text style={[s.slotText, busy && { color: colors.mid }, sel && { color: colors.white, fontWeight: '700' }]}>{busy ? `${b} ✕` : b}</Text>
            </Pressable>
          );
        })}
      </View>
      <Field label="Notas (opcional)" value={notas} onChangeText={setNotas} placeholder="Ej: degradado bajo" />
      <Button title="Confirmar reserva" onPress={confirmar} disabled={!hora} />
      <Caption>El término se calcula con la duración del servicio</Caption>
    </ScrollView>
  );
}

const s = StyleSheet.create({
  label: { color: colors.mid, fontSize: 11, marginBottom: 6 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10, marginBottom: 16 },
  slot: { width: '30%', height: 34, borderRadius: radius.sm, borderWidth: 1, borderColor: colors.border, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.white },
  slotText: { color: colors.navy, fontSize: 12 },
});
