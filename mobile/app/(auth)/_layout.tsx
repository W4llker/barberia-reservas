import { Stack } from 'expo-router';
import { colors } from '@/theme';
export default function AuthLayout() {
  return (
    <Stack screenOptions={{ headerStyle: { backgroundColor: colors.navy }, headerTintColor: colors.white }}>
      <Stack.Screen name="login" options={{ title: 'BarberApp' }} />
      <Stack.Screen name="registro" options={{ title: 'Crear cuenta' }} />
    </Stack>
  );
}
