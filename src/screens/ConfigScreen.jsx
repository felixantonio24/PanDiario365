 import React, { useState } from 'react'; 
import { 
    View, 
    Text, 
    StyleSheet, 
    TextInput, 
    TouchableOpacity, 
    Alert,
    KeyboardAvoidingView,
    Platform,
    ScrollView
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Notifications from 'expo-notifications'; 

export default function ConfigScreen({ navigation }) {
    const [nombre, setNombre] = useState('');

    // --- FUNCIÓN PARA CONFIGURAR LAS NOTIFICACIONES ---
    const programarRecordatorio = async (nombreUsuario) => {
        try {
            // 1. IMPORTANTE: Crear el Canal para Android (El "buzón" de mensajes)
            if (Platform.OS === 'android') {
                await Notifications.setNotificationChannelAsync('default', {
                    name: 'Recordatorio Diario',
                    importance: Notifications.AndroidImportance.MAX,
                    vibrationPattern: [0, 250, 250, 250],
                    lightColor: '#324B64',
                });
            }

            // 2. Pedimos permiso al sistema operativo
            const { status } = await Notifications.requestPermissionsAsync();
            if (status !== 'granted') {
                console.log("Permisos de notificación no concedidos.");
                return;
            }

            // 3. Limpiamos cualquier recordatorio previo para no duplicar
            await Notifications.cancelAllScheduledNotificationsAsync();

            // 4. Programamos la notificación diaria (8:00 AM)
            await Notifications.scheduleNotificationAsync({
                content: {
                    title: `📖 ¡Hola, ${nombreUsuario}!`,
                    body: "Es hora de tu Pan Diario. ¡Tu lectura te espera!",
                    sound: true,
                    priority: Notifications.AndroidNotificationPriority.MAX,
                },
                trigger: { 
                    hour: 8, 
                    minute: 0, 
                    repeats: true 
                },
            });

            console.log("¡Éxito! Notificación programada correctamente.");
        } catch (error) {
            console.warn("Aviso: Notificaciones activas solo para el Build final (APK).");
        }
    };

    // --- FUNCIÓN PARA GUARDAR EL PERFIL ---
    const guardarPerfil = async () => {
        if (nombre.trim() === '') {
            Alert.alert("Espera", "Por favor, dinos tu nombre para personalizar tu plan.");
            return;
        }

        try {
            // Guardamos el nombre
            await AsyncStorage.setItem('user_name', nombre);
            
            // Guardamos la fecha de hoy (esto se usará con la lógica de medianoche en el Home)
            const fechaHoy = new Date().toISOString();
            await AsyncStorage.setItem('fecha_inicio_plan', fechaHoy);

            // Activamos la notificación
            await programarRecordatorio(nombre);

            // Saltamos a la pantalla principal
            navigation.replace('HomeScreen');

        } catch (e) {
            console.error("Error al guardar el perfil:", e);
            Alert.alert("Error", "No se pudo guardar la configuración.");
        }
    };

    return (
        <KeyboardAvoidingView 
            behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
            style={styles.container}
        >
            <ScrollView contentContainerStyle={{flexGrow: 1}}>
                <View style={styles.cabezaazul} />
                
                <View style={styles.form}>
                    <Text style={styles.titulo}>Configuración de Perfil</Text>
            
                    <Text style={styles.label}>1. ¿Cómo te llamas?</Text>
                    <TextInput 
                        style={styles.input} 
                        placeholder="Ejemplo: Felix" 
                        value={nombre} 
                        onChangeText={setNombre}
                        placeholderTextColor="#999"
                    />

                    <Text style={styles.info}>
                        Al comenzar, la app calculará tu "Día 1" a partir de hoy y recibirás un recordatorio diario a las 8:00 AM.
                    </Text>

                    <TouchableOpacity 
                        style={styles.btnGuardar} 
                        onPress={guardarPerfil}
                        activeOpacity={0.7}
                    >
                        <Text style={styles.txtBtn}>GUARDAR Y COMENZAR</Text>
                    </TouchableOpacity>
                </View>
            </ScrollView>
        </KeyboardAvoidingView>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: '#F2F3E3' },
    cabezaazul: { height: 60, backgroundColor: '#324B64' },
    form: { flex: 1, padding: 30, justifyContent: 'center' },
    titulo: { 
        fontSize: 26, 
        fontWeight: 'bold', 
        color: '#324B64', 
        marginBottom: 40, 
        textAlign: 'center', 
        fontFamily: Platform.OS === 'ios' ? 'Georgia' : 'serif' 
    },
    label: { fontSize: 18, color: '#1A242E', marginBottom: 10, fontWeight: 'bold' },
    input: { 
        backgroundColor: 'white', 
        padding: 18, 
        borderRadius: 12, 
        borderWidth: 1, 
        borderColor: '#CCC', 
        fontSize: 16, 
        marginBottom: 25,
        color: '#000',
        elevation: 2,
    },
    info: { 
        color: '#5D4037', 
        textAlign: 'center', 
        marginBottom: 40, 
        fontStyle: 'italic',
        lineHeight: 22 
    },
    btnGuardar: { 
        backgroundColor: '#324B64', 
        padding: 20, 
        borderRadius: 35, 
        alignItems: 'center', 
        elevation: 5,
    },
    txtBtn: { 
        color: 'white', 
        fontWeight: 'bold', 
        fontSize: 16,
        letterSpacing: 1.2
    }
});