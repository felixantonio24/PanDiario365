import React, { useState, useEffect, useRef } from 'react';
import { 
  Text, 
  View, 
  StyleSheet, 
  Image, 
  TouchableOpacity, 
  ImageBackground, 
  ScrollView,
  Animated,
  Easing 
} from "react-native";
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import datosLecturas from '../components/data/lectura.json'; 

export default function HomeScreen() {
  const insets = useSafeAreaInsets();
  
  const [diaActualPlan, setDiaActualPlan] = useState(1); 
  const [lectura, setLectura] = useState(null);
  const [nombreUsuario, setNombreUsuario] = useState('Usuario');
  const [mostrarSaludo, setMostrarSaludo] = useState(false);
  const animacionX = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const inicializar = async () => {
      try {
        // 1. Recuperar nombre
        const nombreGuardado = await AsyncStorage.getItem('user_name');
        if (nombreGuardado) {
          setNombreUsuario(nombreGuardado);
        }

        // 2. Manejo de fecha de inicio
        let fechaInicioStr = await AsyncStorage.getItem('fecha_inicio_plan');
        if (!fechaInicioStr) {
          fechaInicioStr = new Date().toISOString();
          await AsyncStorage.setItem('fecha_inicio_plan', fechaInicioStr);
        }

        // --- LÓGICA CORREGIDA PARA EL CAMBIO DE DÍA (MEDIANOCHE) ---
        const inicio = new Date(fechaInicioStr);
        const hoy = new Date();

        // Normalizamos ambas fechas a las 00:00:00 del calendario local
        const inicioPuro = new Date(inicio.getFullYear(), inicio.getMonth(), inicio.getDate());
        const hoyPuro = new Date(hoy.getFullYear(), hoy.getMonth(), hoy.getDate());

        // Calculamos la diferencia en milisegundos y pasamos a días
        const diffTiempo = hoyPuro.getTime() - inicioPuro.getTime();
        const diffDias = Math.floor(diffTiempo / (1000 * 3600 * 24)) + 1;

        setDiaActualPlan(diffDias);
        buscarLectura(diffDias);
        iniciarBienvenida();
      } catch (e) {
        console.error("Error cargando datos", e);
      }
    };

    inicializar();
  }, []);

  const iniciarBienvenida = () => {
    setMostrarSaludo(true);
    Animated.sequence([
      Animated.timing(animacionX, {
        toValue: 1,
        duration: 800,
        easing: Easing.out(Easing.back(1.5)),
        useNativeDriver: true,
      }),
      Animated.delay(3000),
      Animated.timing(animacionX, {
        toValue: 0,
        duration: 600,
        easing: Easing.in(Easing.ease),
        useNativeDriver: true,
      }),
    ]).start(() => setMostrarSaludo(false));
  };

  const buscarLectura = (numeroDia) => {
    const encontrada = datosLecturas.find(item => item.id === numeroDia);
    setLectura(encontrada);
  };

  const cambiarDia = (salto) => {
    const nuevoDia = diaActualPlan + salto;
    if (nuevoDia >= 1 && nuevoDia <= 365) {
      setDiaActualPlan(nuevoDia);
      buscarLectura(nuevoDia);
    }
  };

  return (
    <View style={styles.container}>
      <View style={styles.headerFijo}>
        <View style={styles.cabezaazul} />

        {mostrarSaludo && (
          <Animated.View style={[
            styles.burbujaSaludo,
            {
              transform: [{
                translateX: animacionX.interpolate({
                  inputRange: [0, 1],
                  outputRange: [-250, 20]
                })
              }]
            }
          ]}>
            <Text style={styles.txtSaludo}>Hola, {nombreUsuario} 👋</Text>
          </Animated.View>
        )}

        <ImageBackground 
          source={require('../../assets/bannerdiario.png')}
          style={styles.bannerposition}
          resizeMode='contain'
        />
        <View style={styles.marcoTitulo}>
          <ImageBackground 
            source={require('../../assets/header.png')}
            style={styles.parrheader}
            resizeMode={'contain'}
          >   
            <Text style={styles.txtIdDia}>{lectura ? "Día " + lectura.id : ""}</Text>
            <Text style={styles.txtTema}>{lectura ? lectura.tema : "Cargando..."}</Text>
          </ImageBackground> 
        </View>
      </View>

      <ScrollView 
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.centrarImagen}>
          <Image
            source={require('../../assets/bibliaprincipal.png')}
            style={styles.imgBibliaPrincipal}
            resizeMode="stretch"
          />
        </View>

        <View style={styles.contenedorInvitacion}>
          <Text style={styles.txtInvitacion}>Te invito a leer hoy en tu Biblia física:</Text>
          <View style={styles.filaCita}>
             <View style={{flex: 1}} />
             <Text style={styles.txtCita}>{lectura ? lectura.cita : ""}</Text>
             <View style={{flex: 1, flexDirection: 'row', alignItems: 'center'}}>
                <Image
                  source={require('../../assets/biblia.png')}
                  style={styles.imgIconoBiblia}
                  resizeMode='stretch'
                />
             </View>
          </View>
        </View>

        <View style={styles.cajaReflexion}>
          <Text style={styles.tituloReflexion}>REFLEXIÓN DEL DÍA</Text>
          <Text style={styles.txtResumen}>{lectura ? lectura.resumen : "Cargando..."}</Text>
        </View>
      </ScrollView>

      <View style={[
        styles.footerNav, 
        { 
          height: 85 + insets.bottom, 
          paddingBottom: insets.bottom 
        }
      ]}>
        <TouchableOpacity onPress={() => cambiarDia(-1)} style={styles.btnNav}>
          <Image 
            source={require('../../assets/derecha.png')}
            style={styles.iconFlecha}
            resizeMode='contain' 
          />
          <Text style={styles.txtNav}>Ayer</Text>
        </TouchableOpacity>

        <View style={styles.centrarReloj}>
          <Image 
            source={require('../../assets/reloj.png')}
            style={styles.imgReloj}
            resizeMode='stretch'
          />
        </View>

        <TouchableOpacity onPress={() => cambiarDia(1)} style={styles.btnNav}>
          <Text style={styles.txtNav}>Mañana</Text>
          <Image 
            source={require('../../assets/izquierdaa.png')}
            style={styles.iconFlecha}
            resizeMode='contain' 
          />
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F2F3E3' },
  headerFijo: { zIndex: 10, backgroundColor: '#F2F3E3', width: '100%' },
  cabezaazul: { height: 90, backgroundColor: '#324B64' },
  burbujaSaludo: {
    position: 'absolute',
    top: 45,
    backgroundColor: '#000000',
    paddingVertical: 12,
    paddingHorizontal: 20,
    borderRadius: 30,
    zIndex: 100,
    elevation: 15,
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.5,
    shadowRadius: 10,
    borderWidth: 1.5,
    borderColor: '#444444',
  },
  txtSaludo: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: 'bold',
    fontFamily: 'serif',
    letterSpacing: 0.5,
    textTransform: 'uppercase',
  },
  bannerposition: {
    width: '100%',
    height: 110,
    marginTop: -75 
  },
  marcoTitulo: {  
    alignItems: 'center',
    marginTop: -25,
    marginBottom: 5 
  },
  parrheader: {   
    width: '100%',
    height: 120,
    justifyContent: 'center',
    alignItems: "center" 
  },
  txtIdDia: {
    fontSize: 17,
    color: '#324B64',
    fontWeight: 'bold',
    marginBottom: 2 
  },
  txtTema: {      
    fontSize: 21.5,
    fontWeight: 'bold',
    color: '#324B64',
    textAlign: 'center',
    paddingHorizontal: 40 
  },
  scrollContent: {
    paddingBottom: 20,
    alignItems: 'center' 
  },
  centrarImagen: {
    width: '100%',
    alignItems: 'center' 
  },
  imgBibliaPrincipal: {
    width: 240,
    height: 60,
    marginTop: 5 
  },
  contenedorInvitacion: { 
    marginTop: 15,
    paddingHorizontal: 25,
    alignItems: 'center',
    width: '100%' 
  },
  txtInvitacion: {
    color: '#324B64',
    fontSize: 24,
    textAlign: 'center',
    fontWeight: 'bold',
    fontFamily: 'serif' 
  },
  filaCita: {     
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 10,
    width: '100%' 
  },
  txtCita: {         
    fontSize: 27,
    color: '#FF0000',
    fontWeight: '900',
    fontFamily: "serif",
    textAlign: 'center' 
  },
  imgIconoBiblia: {
    width: 60,
    height: 50,
    marginLeft: 5 
  },
  cajaReflexion: {
    backgroundColor: '#F4E7C5',
    width: '90%',
    padding: 20,
    marginTop: 15,
    borderRadius: 15,
    elevation: 2,
    marginBottom: 10 
  },
  tituloReflexion: {
    textAlign: "center",
    fontWeight: 'bold',
    marginBottom: 8,
    fontSize: 19,
    color: '#324B64' 
  },
  txtResumen: { 
    lineHeight: 24,
    textAlign: "justify",
    fontSize: 17,
    color: '#324B64', 
    fontFamily: "serif", 
    fontWeight: "600" 
  },
  footerNav: { 
    flexDirection: 'row', 
    justifyContent: 'space-between', 
    alignItems: 'center', 
    paddingHorizontal: 20, 
    backgroundColor: '#F2F3E3', 
    borderTopWidth: 0.5, 
    borderTopColor: '#CCC' 
  },
  btnNav: { 
    flexDirection: 'row',
    alignItems: 'center' 
  },
  iconFlecha: {
    width: 25,
    height: 25 
  },
  txtNav: {
    fontSize: 16,
    fontWeight: 'bold',
    marginHorizontal: 5 
  },
  centrarReloj: { 
    alignItems: 'center', 
    justifyContent: 'center' 
  },
  imgReloj: { width: 55, height: 50 }
});