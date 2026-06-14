// notifications.js
// -----------------------------------------------------------------------
// Módulo encargado de configurar y disparar notificaciones locales
// usando expo-notifications. Funciona tanto con la app abierta como
// en segundo plano.
// -----------------------------------------------------------------------

import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';

// Configuración global: define cómo se debe comportar una notificación
// cuando llega mientras la app está abierta (foreground).
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
  }),
});

/**
 * Solicita permisos de notificación al usuario.
 * Debe llamarse al iniciar la aplicación.
 */
export const solicitarPermisos = async () => {
  const { status: existingStatus } = await Notifications.getPermissionsAsync();
  let finalStatus = existingStatus;

  if (existingStatus !== 'granted') {
    const { status } = await Notifications.requestPermissionsAsync();
    finalStatus = status;
  }

  // Canal requerido en Android para que se muestren correctamente
  if (Platform.OS === 'android') {
    await Notifications.setNotificationChannelAsync('default', {
      name: 'default',
      importance: Notifications.AndroidImportance.HIGH,
      vibrationPattern: [0, 250, 250, 250],
      lightColor: '#2E86DE',
    });
  }

  return finalStatus === 'granted';
};

/**
 * Dispara una notificación local inmediata.
 * Se utiliza al crear, actualizar o eliminar un medicamento.
 * @param {string} titulo - Título de la notificación
 * @param {string} cuerpo - Cuerpo / mensaje de la notificación
 */
export const notificarInmediato = async (titulo, cuerpo) => {
  await Notifications.scheduleNotificationAsync({
    content: {
      title: titulo,
      body: cuerpo,
      sound: true,
    },
    trigger: null, // null = mostrar inmediatamente
  });
};

/**
 * Programa una notificación diaria recordatorio a la hora indicada
 * para tomar el medicamento (formato "HH:MM").
 * Retorna el identificador de la notificación programada,
 * útil para poder cancelarla luego si el medicamento se edita o elimina.
 */
export const programarRecordatorio = async (nombreMedicamento, dosis, hora) => {
  const [horas, minutos] = hora.split(':').map(Number);

  const id = await Notifications.scheduleNotificationAsync({
    content: {
      title: '💊 Recordatorio de medicamento',
      body: `Es hora de tomar: ${nombreMedicamento} (${dosis})`,
      sound: true,
    },
    trigger: {
      hour: horas,
      minute: minutos,
      repeats: true, // se repite todos los días a esa hora
    },
  });

  return id;
};

/**
 * Cancela una notificación programada usando su identificador.
 */
export const cancelarRecordatorio = async (notificationId) => {
  if (!notificationId) return;
  await Notifications.cancelScheduledNotificationAsync(notificationId);
};
