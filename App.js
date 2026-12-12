 import React, { useState, useEffect } from 'react'; // 1. Agregamos hooks
import { StatusBar } from 'expo-status-bar';
import { View, ActivityIndicator } from 'react-native'; // Para mostrar una carga
import { SafeAreaProvider } from 'react-native-safe-area-context';
import AsyncStorage from '@react-native-async-storage/async-storage'; 
import * as Notifications from 'expo-notifications';
import { NavigationContainer } from '@react-navigation/native';
import { createStackNavigator } from '@react-navigation/stack';

import WelcomeScreen from './src/screens/WelcomeScreen';
import ConfigScreen from './src/screens/ConfigScreen';
import HomeScreen from './src/screens/HomeScreen';

const Stack = createStackNavigator();

export default function App() {
  const [cargando, setCargando] = useState(true);
  const [usuarioExiste, setUsuarioExiste] = useState(false);

  useEffect(() => {
    const verificarUsuario = async () => {
      try {
        const nombre = await AsyncStorage.getItem('user_name');
        if (nombre) {
          setUsuarioExiste(true);
        }
      } catch (e) {
        console.error(e);
      } finally {
        setCargando(false);
      }
    };
    verificarUsuario();
  }, []);

  // Mientras revisa la memoria, mostramos una pantalla de carga simple
  if (cargando) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#324B64' }}>
        <ActivityIndicator size="large" color="#ffffff" />
      </View>
    );
  }

  return (
    <SafeAreaProvider>
      <StatusBar style="light" translucent={true} backgroundColor="transparent" />
      
      <NavigationContainer>
        {/* LA MAGIA ESTÁ AQUÍ: Si el usuario existe, el inicio es HomeScreen */}
        <Stack.Navigator initialRouteName={usuarioExiste ? "HomeScreen" : "Welcome"}>
          
          <Stack.Screen 
            name="Welcome" 
            component={WelcomeScreen} 
            options={{ headerShown: false }} 
          />

          <Stack.Screen 
            name="ConfigScreen" 
            component={ConfigScreen} 
            options={{ 
              title: 'Configurar Perfil',
              headerStyle: { backgroundColor: '#324B64' },
              headerTintColor: '#fff',
              headerTitleAlign: 'center'
            }} 
          />

          <Stack.Screen 
            name="HomeScreen" 
            component={HomeScreen} 
            options={{ headerShown: false }} 
          />

        </Stack.Navigator>
      </NavigationContainer>
    </SafeAreaProvider>
  );
}