// Alert.alert de React Native no hace nada en la versión web (react-native-web).
// aviso() usa Alert en Android/iOS y window.alert / window.confirm en el navegador.
import { Alert, AlertButton, Platform } from 'react-native';

export function aviso(titulo: string, mensaje?: string, botones?: AlertButton[]) {
  if (Platform.OS !== 'web') { Alert.alert(titulo, mensaje, botones); return; }
  const texto = mensaje ? `${titulo}\n\n${mensaje}` : titulo;
  const acciones = (botones ?? []).filter((b) => b.style !== 'cancel');
  if ((botones ?? []).length > 1) {
    if (globalThis.confirm?.(texto)) acciones[acciones.length - 1]?.onPress?.();
    return;
  }
  globalThis.alert?.(texto);
  acciones[0]?.onPress?.();
}
