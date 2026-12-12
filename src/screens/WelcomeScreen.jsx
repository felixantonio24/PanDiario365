import React from "react";
import { 
  View, 
  Text, 
  StyleSheet, 
  Image, 
  TouchableOpacity 
} from 'react-native';

export default function WelcomeScreen({ navigation }) {
  return (
    <View style={styles.container}>
      {/* Cabecera azul */}
      <View style={styles.cabezaazul} />

      {/* Contenido Central */}
      <View style={styles.centroContent}>
        <Image 
          source={require('../../assets/bannerdiario.png')}
          style={styles.logo}
          resizeMode="contain"
        />
        
        <Text style={styles.titulo}>¡Bienvenido a tu plan de Lectura Diaria!</Text>
        
        <Text style={styles.subtitulo}>
          Comienza tu viaje espiritual hoy mismo y fortalece tu fe día tras día.
        </Text>

        {/* Botón para navegar a la configuración */}
        <TouchableOpacity 
          style={styles.btnEmpezar}
          onPress={() => navigation.navigate('ConfigScreen')} // CORREGIDO: navigate con 'i'
        >
          <Text style={styles.txtBtn}>EMPEZAR MI PLAN</Text>
        </TouchableOpacity>

        <Text style={styles.txtFooter}>O configura tu perfil</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F2F3E3',
  },
  cabezaazul: {
    height: 100,
    backgroundColor: '#324B64',
    width: '100%',
  },
  centroContent: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 30,
    marginTop: -50,
  },
  logo: {
    width: 280,
    height: 150,
    marginBottom: 20,
  },
  titulo: {
    fontSize: 26,
    fontWeight: 'bold',
    color: '#1A242E',
    textAlign: 'center',
    fontFamily: 'serif',
    marginBottom: 15,
  },
  subtitulo: {
    fontSize: 18,
    color: '#5D4037',
    textAlign: 'center',
    lineHeight: 26,
    marginBottom: 40,
  },
  btnEmpezar: {
    backgroundColor: '#324B64',
    paddingVertical: 15,
    paddingHorizontal: 40,
    borderRadius: 30,
    elevation: 5, // Sombra para Android
    shadowColor: '#000', // Sombra para iOS
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
  },
  txtBtn: {
    color: 'white',
    fontSize: 18,
    fontWeight: 'bold',
  },
  txtFooter: {
    marginTop: 20,
    fontSize: 14,
    color: '#999',
  }
});