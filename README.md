# 💊 MedControlApp — Control de Medicamentos

App móvil desarrollada en **React Native (Expo)** que permite registrar
medicamentos de forma persistente con **SQLite** y enviar
**notificaciones locales** para recordar al usuario cuándo debe tomarlos.

## 📋 Explicación general (resumen, máx. 5 líneas)

La app guarda cada medicamento (nombre, dosis, hora y notas) en una base
de datos SQLite local mediante `expo-sqlite`. Al crear, editar o eliminar
un registro se dispara una notificación local inmediata confirmando la
acción (`expo-notifications`), y además se programa un recordatorio
diario repetitivo a la hora indicada para tomar el medicamento. El CRUD
completo se maneja desde una sola pantalla con un modal de formulario y
una lista (`FlatList`) que se recarga tras cada operación.

## 🚀 Instalación y ejecución

> ✅ Este proyecto está configurado para **Expo SDK 54**, que es la versión
> que tu Expo Go (Play Store) soporta actualmente.

```bash
# 1. Instalar dependencias base
npm install

# 2. (PASO CLAVE) Dejar que Expo ajuste automáticamente TODAS las
#    versiones de los paquetes a las correctas para SDK 54:
npx expo install --fix

# 3. Verificar que todo esté correcto
npx expo-doctor

# 4. Iniciar el proyecto limpiando caché
npx expo start -c
```

### Si en el futuro Expo Go se actualiza a un SDK más nuevo

1. Abre Expo Go en tu teléfono y revisa "Supported SDK" en la pantalla
   de inicio o en Configuración.
2. En la PC, corre:
   ```bash
   npx expo install expo@~<NUEVO_SDK>.0.0 --fix
   ```
   Por ejemplo, si ahora soporta SDK 56:
   ```bash
   npx expo install expo@~56.0.0 --fix
   ```
3. Repite `npx expo start -c`.

Escanea el código QR con la app **Expo Go** (Android/iOS) o usa un
emulador (`npx expo start --android`).

> ⚠️ Las notificaciones programadas (`repeats: true`) funcionan en
> dispositivos físicos y emuladores con Google Play Services. En Expo Go
> algunas notificaciones programadas pueden tener limitaciones; para
> producción se recomienda generar un build con `expo-dev-client` o
> `eas build`.

## 🗂️ Estructura del proyecto

```
MedControlApp/
├── App.js              # UI principal, formulario y lógica CRUD
├── database.js         # Configuración SQLite y funciones CRUD
├── notifications.js    # Permisos y disparo/programación de notificaciones
├── app.json            # Configuración de Expo (permisos, plugin notificaciones)
├── babel.config.js
└── package.json
```

## ✅ Funcionalidades implementadas

- **Entidad "Medicamento"**: id, nombre, dosis, hora, notas, fechaCreacion.
- **CRUD completo** sobre SQLite:
  - Crear medicamento (formulario modal).
  - Leer/listar medicamentos (FlatList ordenada por hora).
  - Actualizar medicamento existente.
  - Eliminar medicamento (con confirmación).
- **Notificaciones locales**:
  - Notificación inmediata al crear, editar o eliminar.
  - Recordatorio diario programado a la hora del medicamento.
- **Interfaz organizada**: header, lista de tarjetas, botón flotante "+",
  modal de formulario con validaciones básicas.

## 📤 Entregables sugeridos

1. Video/capturas mostrando: agregar medicamento → notificación →
   editar → notificación → eliminar → notificación.
2. Esta explicación (sección "Explicación general" arriba).
3. Link del repositorio GitHub con este código.
4. Código fuente (este proyecto).
