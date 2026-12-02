// Barra inferior: Reservas · Nueva · Cuenta (visible solo con sesión activa).
import { Tabs } from 'expo-router';
import React from 'react';
import { Text } from 'react-native';
import { colors } from '@/theme';

const icon = (glyph: string) => ({ color }: { color: string }) => <Text style={{ color, fontSize: 18, fontWeight: '700' }}>{glyph}</Text>;

export default function TabsLayout() {
  return (
    <Tabs screenOptions={{
      headerStyle: { backgroundColor: colors.navy }, headerTintColor: colors.white, headerTitleStyle: { fontWeight: '700' },
      tabBarActiveTintColor: colors.red, tabBarInactiveTintColor: colors.mid, tabBarLabelStyle: { fontSize: 11 },
    }}>
      <Tabs.Screen name="index" options={{ title: 'Mis reservas', tabBarLabel: 'Reservas', tabBarIcon: icon('▤') }} />
      <Tabs.Screen name="nueva" options={{ title: 'Nueva reserva', tabBarLabel: 'Nueva', tabBarIcon: icon('+') }} />
      <Tabs.Screen name="cuenta" options={{ title: 'Mi cuenta', tabBarLabel: 'Cuenta', tabBarIcon: icon('●') }} />
    </Tabs>
  );
}
