// App.js
// -----------------------------------------------------------------------
// Componente principal de la aplicación "Control de Medicamentos".
// Integra SQLite para persistencia y notificaciones locales para
// recordar al usuario cuándo debe tomar cada medicamento.
// -----------------------------------------------------------------------

import React, { useEffect, useState } from 'react';
import {
  SafeAreaView,
  View,
  Text,
  TextInput,
  TouchableOpacity,
  FlatList,
  StyleSheet,
  Alert,
  Modal,
  ScrollView,
} from 'react-native';
import { StatusBar } from 'expo-status-bar';

import {
  initDatabase,
  crearMedicamento,
  obtenerMedicamentos,
  actualizarMedicamento,
  eliminarMedicamento,
} from './database';

import {
  solicitarPermisos,
  notificarInmediato,
  programarRecordatorio,
} from './notifications';

export default function App() {
  // Lista de medicamentos cargados desde SQLite
  const [medicamentos, setMedicamentos] = useState([]);

  // Estado del formulario (creación / edición)
  const [modalVisible, setModalVisible] = useState(false);
  const [editandoId, setEditandoId] = useState(null);
  const [nombre, setNombre] = useState('');
  const [dosis, setDosis] = useState('');
  const [hora, setHora] = useState('');
  const [notas, setNotas] = useState('');

  // -----------------------------------------------------------------
  // Inicialización: crea la tabla, pide permisos y carga datos
  // -----------------------------------------------------------------
  useEffect(() => {
    try {
      initDatabase();
    } catch (e) {
      console.log('Error inicializando base de datos:', e);
    }

    try {
      solicitarPermisos();
    } catch (e) {
      console.log('Error solicitando permisos de notificación:', e);
    }

    cargarMedicamentos();
  }, []);

  const cargarMedicamentos = () => {
    const data = obtenerMedicamentos();
    setMedicamentos(data);
  };

  // -----------------------------------------------------------------
  // Manejo del formulario
  // -----------------------------------------------------------------
  const abrirFormularioNuevo = () => {
    setEditandoId(null);
    setNombre('');
    setDosis('');
    setHora('');
    setNotas('');
    setModalVisible(true);
  };

  const abrirFormularioEditar = (item) => {
    setEditandoId(item.id);
    setNombre(item.nombre);
    setDosis(item.dosis);
    setHora(item.hora);
    setNotas(item.notas);
    setModalVisible(true);
  };

  const validarFormulario = () => {
    if (!nombre.trim() || !dosis.trim() || !hora.trim()) {
      Alert.alert('Campos incompletos', 'Nombre, dosis y hora son obligatorios.');
      return false;
    }
    const regexHora = /^([01]\d|2[0-3]):([0-5]\d)$/;
    if (!regexHora.test(hora.trim())) {
      Alert.alert('Formato de hora inválido', 'Usa el formato HH:MM (ej. 08:30).');
      return false;
    }
    return true;
  };

  // -----------------------------------------------------------------
  // CREATE
  // -----------------------------------------------------------------
  const guardarNuevoMedicamento = async () => {
    if (!validarFormulario()) return;

    try {
      // 1. Guardar en SQLite (esto SIEMPRE debe ejecutarse)
      crearMedicamento(nombre.trim(), dosis.trim(), hora.trim(), notas.trim());

      // 2. Notificaciones: si fallan, no deben bloquear el guardado
      try {
        await programarRecordatorio(nombre.trim(), dosis.trim(), hora.trim());
        await notificarInmediato(
          '✅ Medicamento registrado',
          `${nombre.trim()} (${dosis.trim()}) se programó para las ${hora.trim()}.`
        );
      } catch (notifError) {
        console.log('Error en notificaciones (no crítico):', notifError);
      }

      setModalVisible(false);
      cargarMedicamentos();
    } catch (dbError) {
      console.log('Error al guardar en base de datos:', dbError);
      Alert.alert('Error', 'No se pudo guardar el medicamento. ' + dbError.message);
    }
  };

  // -----------------------------------------------------------------
  // UPDATE
  // -----------------------------------------------------------------
  const guardarEdicionMedicamento = async () => {
    if (!validarFormulario()) return;

    try {
      // 1. Actualizar en SQLite (esto SIEMPRE debe ejecutarse)
      actualizarMedicamento(editandoId, nombre.trim(), dosis.trim(), hora.trim(), notas.trim());

      // 2. Notificaciones: si fallan, no deben bloquear la actualización
      try {
        await programarRecordatorio(nombre.trim(), dosis.trim(), hora.trim());
        await notificarInmediato(
          '✏️ Medicamento actualizado',
          `${nombre.trim()} se actualizó correctamente.`
        );
      } catch (notifError) {
        console.log('Error en notificaciones (no crítico):', notifError);
      }

      setModalVisible(false);
      cargarMedicamentos();
    } catch (dbError) {
      console.log('Error al actualizar en base de datos:', dbError);
      Alert.alert('Error', 'No se pudo actualizar el medicamento. ' + dbError.message);
    }
  };

  const onGuardar = () => {
    if (editandoId) {
      guardarEdicionMedicamento();
    } else {
      guardarNuevoMedicamento();
    }
  };

  // -----------------------------------------------------------------
  // DELETE
  // -----------------------------------------------------------------
  const confirmarEliminar = (item) => {
    Alert.alert(
      'Eliminar medicamento',
      `¿Seguro que deseas eliminar "${item.nombre}"?`,
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Eliminar',
          style: 'destructive',
          onPress: async () => {
            try {
              eliminarMedicamento(item.id);
              try {
                await notificarInmediato(
                  '🗑️ Medicamento eliminado',
                  `${item.nombre} fue eliminado de tu lista.`
                );
              } catch (notifError) {
                console.log('Error en notificaciones (no crítico):', notifError);
              }
              cargarMedicamentos();
            } catch (dbError) {
              console.log('Error al eliminar:', dbError);
              Alert.alert('Error', 'No se pudo eliminar el medicamento. ' + dbError.message);
            }
          },
        },
      ]
    );
  };

  // -----------------------------------------------------------------
  // Render de cada item de la lista (READ)
  // -----------------------------------------------------------------
  const renderItem = ({ item }) => (
    <View style={styles.card}>
      <View style={{ flex: 1 }}>
        <Text style={styles.cardTitle}>{item.nombre}</Text>
        <Text style={styles.cardSubtitle}>Dosis: {item.dosis}</Text>
        <Text style={styles.cardSubtitle}>Hora: {item.hora}</Text>
        {item.notas ? <Text style={styles.cardNotes}>Notas: {item.notas}</Text> : null}
      </View>
      <View style={styles.cardActions}>
        <TouchableOpacity style={styles.editBtn} onPress={() => abrirFormularioEditar(item)}>
          <Text style={styles.btnText}>Editar</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.deleteBtn} onPress={() => confirmarEliminar(item)}>
          <Text style={styles.btnText}>Eliminar</Text>
        </TouchableOpacity>
      </View>
    </View>
  );

  // -----------------------------------------------------------------
  // UI principal
  // -----------------------------------------------------------------
  return (
    <SafeAreaView style={styles.container}>
      <StatusBar style="light" />
      <View style={styles.header}>
        <Text style={styles.headerTitle}>💊 Control de Medicamentos</Text>
      </View>

      {medicamentos.length === 0 ? (
        <View style={styles.empty}>
          <Text style={styles.emptyText}>
            No tienes medicamentos registrados todavía.{'\n'}
            Presiona "+" para agregar uno.
          </Text>
        </View>
      ) : (
        <FlatList
          data={medicamentos}
          keyExtractor={(item) => item.id.toString()}
          renderItem={renderItem}
          contentContainerStyle={{ padding: 16 }}
        />
      )}

      <TouchableOpacity style={styles.fab} onPress={abrirFormularioNuevo}>
        <Text style={styles.fabText}>+</Text>
      </TouchableOpacity>

      {/* Modal de formulario para crear / editar */}
      <Modal visible={modalVisible} animationType="slide" transparent>
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <ScrollView>
              <Text style={styles.modalTitle}>
                {editandoId ? 'Editar medicamento' : 'Nuevo medicamento'}
              </Text>

              <Text style={styles.label}>Nombre *</Text>
              <TextInput
                style={styles.input}
                placeholder="Ej. Paracetamol"
                value={nombre}
                onChangeText={setNombre}
              />

              <Text style={styles.label}>Dosis *</Text>
              <TextInput
                style={styles.input}
                placeholder="Ej. 1 tableta / 5ml"
                value={dosis}
                onChangeText={setDosis}
              />

              <Text style={styles.label}>Hora (HH:MM) *</Text>
              <TextInput
                style={styles.input}
                placeholder="Ej. 08:30"
                value={hora}
                onChangeText={setHora}
                keyboardType="numbers-and-punctuation"
              />

              <Text style={styles.label}>Notas</Text>
              <TextInput
                style={[styles.input, { height: 80 }]}
                placeholder="Ej. Tomar después de comer"
                value={notas}
                onChangeText={setNotas}
                multiline
              />

              <View style={styles.modalActions}>
                <TouchableOpacity
                  style={styles.cancelBtn}
                  onPress={() => setModalVisible(false)}
                >
                  <Text style={styles.btnText}>Cancelar</Text>
                </TouchableOpacity>
                <TouchableOpacity style={styles.saveBtn} onPress={onGuardar}>
                  <Text style={styles.btnText}>Guardar</Text>
                </TouchableOpacity>
              </View>
            </ScrollView>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

// -----------------------------------------------------------------------
// Estilos
// -----------------------------------------------------------------------
const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F4F6F8' },
  header: {
    backgroundColor: '#2E86DE',
    paddingVertical: 18,
    alignItems: 'center',
  },
  headerTitle: { color: '#fff', fontSize: 20, fontWeight: 'bold' },
  empty: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 24 },
  emptyText: { textAlign: 'center', color: '#888', fontSize: 16 },
  card: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    flexDirection: 'row',
    justifyContent: 'space-between',
    elevation: 2,
    shadowColor: '#000',
    shadowOpacity: 0.1,
    shadowRadius: 4,
    shadowOffset: { width: 0, height: 2 },
  },
  cardTitle: { fontSize: 17, fontWeight: 'bold', color: '#2D3436', marginBottom: 4 },
  cardSubtitle: { fontSize: 14, color: '#555' },
  cardNotes: { fontSize: 13, color: '#999', marginTop: 4, fontStyle: 'italic' },
  cardActions: { justifyContent: 'space-between', marginLeft: 8 },
  editBtn: {
    backgroundColor: '#FFA502',
    paddingVertical: 6,
    paddingHorizontal: 10,
    borderRadius: 8,
    marginBottom: 6,
  },
  deleteBtn: {
    backgroundColor: '#E74C3C',
    paddingVertical: 6,
    paddingHorizontal: 10,
    borderRadius: 8,
  },
  btnText: { color: '#fff', fontWeight: '600', fontSize: 13, textAlign: 'center' },
  fab: {
    position: 'absolute',
    right: 24,
    bottom: 32,
    backgroundColor: '#2E86DE',
    width: 56,
    height: 56,
    borderRadius: 28,
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 4,
  },
  fabText: { color: '#fff', fontSize: 28, fontWeight: 'bold', marginTop: -2 },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.4)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: '#fff',
    borderTopLeftRadius: 16,
    borderTopRightRadius: 16,
    padding: 20,
    maxHeight: '85%',
  },
  modalTitle: { fontSize: 18, fontWeight: 'bold', marginBottom: 16, color: '#2D3436' },
  label: { fontSize: 14, color: '#555', marginBottom: 4, marginTop: 8 },
  input: {
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 15,
  },
  modalActions: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    marginTop: 20,
    gap: 10,
  },
  cancelBtn: {
    backgroundColor: '#B2BEC3',
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderRadius: 8,
  },
  saveBtn: {
    backgroundColor: '#27AE60',
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderRadius: 8,
  },
});
