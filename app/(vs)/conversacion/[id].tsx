import React, { useState, useEffect, useRef } from "react";
import { Alert, ScrollView, ActivityIndicator, View, Text, TouchableOpacity } from "react-native";
import styled from "styled-components/native";
import { Ionicons } from "@expo/vector-icons";
import { useLocalSearchParams, useNavigation } from "expo-router";
import { DrawerActions } from '@react-navigation/native';
import * as ImagePicker from "expo-image-picker";
import { Video, ResizeMode } from "expo-av"; 

// Importamos el cliente
import { supabase } from "../../lib/supabaseClient"; 

export default function Conversacion() {
  const { id } = useLocalSearchParams();
  const navigation = useNavigation();
  const scrollViewRef = useRef<ScrollView>(null);
  
  const [mensajes, setMensajes] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [procesando, setProcesando] = useState(false);

  // 1. 🔎 Cargar HISTORIAL
  useEffect(() => {
    const fetchHistorial = async () => {
      try {
        if (!supabase) return;
        
        // 👇 CAMBIO CLAVE: Usamos select("*") para evitar errores 400 por nombres de columna
        const { data, error } = await supabase
          .from("respuestas")
          .select("*") 
          .eq("id_conversacion", id)
          .order("created_at", { ascending: true });

        if (error) throw error;

        console.log("Datos crudos de Supabase:", data); // Para depurar en consola

        // Mapeamos intentando ambas opciones (Mayúscula y minúscula)
        const historialMapeado = (data || []).map(row => ({
          id: row.id,
          // 👇 Intentamos leer 'Respuesta', 'respuesta' o 'mensaje' para asegurar que no falle
          contenido: row.Respuesta || row.respuesta || row.mensaje || "Sin contenido",
          es_usuario: false, 
          video_url: null
        }));

        setMensajes(historialMapeado);
      } catch (err: any) {
        console.error("Error cargando historial:", err.message);
      } finally {
        setLoading(false);
      }
    };

    if (id) fetchHistorial();
  }, [id]);

  // Auto-scroll
  useEffect(() => {
    setTimeout(() => scrollViewRef.current?.scrollToEnd({ animated: true }), 100);
  }, [mensajes, procesando]);

  // 2. 🎥 PROCESO: Grabar -> Mostrar Video -> Enviar API -> Guardar Respuesta
  const procesarVideo = async (uri: string) => {
    if (procesando) return;
    setProcesando(true);
    console.log("--- INICIO PROCESO ---");

    try {
      // A. Mostrar video local
      const msgVideoLocal = {
        id: Date.now(),
        contenido: "Video enviado",
        es_usuario: true,
        video_url: uri 
      };
      setMensajes(prev => [...prev, msgVideoLocal]);

      // B. Simular API
      console.log("Enviando video a API...");
      await new Promise((resolve) => setTimeout(resolve, 2000)); 
      
      const respuestaTextoAPI = "Análisis completado: Se detectó actividad en el video.";

      // C. Guardar en Supabase
      // IMPORTANTE: Aquí sí intentamos usar el nombre exacto para insertar.
      // Si falla el insert, prueba cambiar 'Respuesta' por 'respuesta' aquí también.
      const { data, error } = await supabase
        .from("respuestas")
        .insert([
          { 
            id_conversacion: id, 
            Respuesta: respuestaTextoAPI 
          }
        ])
        .select("*") // Seleccionamos todo al retornar
        .single();

      if (error) throw error;

      // D. Mostrar respuesta
      const msgRespuestaDB = {
        id: data.id,
        contenido: data.Respuesta || data.respuesta, // Manejo seguro
        es_usuario: false,
        video_url: null
      };

      setMensajes(prev => [...prev, msgRespuestaDB]);

    } catch (error: any) {
      Alert.alert("Error", "Fallo en el proceso: " + error.message);
      console.error(error);
    } finally {
      setProcesando(false);
    }
  };

  // --- Selectores ---
  const abrirGaleria = async () => {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== "granted") return Alert.alert("Permiso denegado");
    const res = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Videos,
      allowsEditing: true, quality: 0.5,
    });
    if (!res.canceled) procesarVideo(res.assets[0].uri);
  };

  const abrirCamara = async () => {
    const { status } = await ImagePicker.requestCameraPermissionsAsync();
    if (status !== "granted") return Alert.alert("Permiso denegado");
    const res = await ImagePicker.launchCameraAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Videos,
      allowsEditing: true, quality: 0.5,
    });
    if (!res.canceled) procesarVideo(res.assets[0].uri);
  };

  return (
    <Pantalla>
      <Encabezado>
        <TouchableOpacity onPress={() => navigation.dispatch(DrawerActions.openDrawer())}>
           <Ionicons name="menu" size={30} color="#333" />
        </TouchableOpacity>
        <TituloHeader>Chat #{id ? id.toString().slice(0,4) : ''}</TituloHeader>
        <View style={{width: 30}} />
      </Encabezado>

      <ScrollView ref={scrollViewRef} contentContainerStyle={{ paddingBottom: 140, padding: 16 }}>
        {loading && <ActivityIndicator size="large" color="#4A90E2" />}
        
        {mensajes.length === 0 && !loading && (
           <View style={{alignItems: 'center', marginTop: 50, opacity: 0.5}}>
             <Ionicons name="videocam-outline" size={60} color="#333" />
             <Text>Sube un video para obtener respuesta</Text>
           </View>
        )}

        {mensajes.map((msg, index) => (
          <Burbuja 
            key={msg.id || index} 
            esUsuario={msg.es_usuario}
          >
            {msg.video_url ? (
              <View>
                <Video
                  source={{ uri: msg.video_url }}
                  style={{ width: 220, height: 160, borderRadius: 10, backgroundColor: 'black' }}
                  useNativeControls
                  resizeMode={ResizeMode.CONTAIN}
                />
                <Text style={{color: '#333', fontSize: 10, marginTop: 4, textAlign: 'right'}}>Video subido</Text>
              </View>
            ) : (
              <TextoBurbuja esUsuario={msg.es_usuario}>
                {msg.contenido}
              </TextoBurbuja>
            )}
          </Burbuja>
        ))}

        {procesando && (
          <Burbuja esUsuario={false} style={{opacity: 0.7}}>
            <ActivityIndicator size="small" color="#FFF" />
            <TextoBurbuja esUsuario={false} style={{marginLeft: 10}}>Analizando...</TextoBurbuja>
          </Burbuja>
        )}
      </ScrollView>

      <BarraInferior>
        <Boton onPress={abrirCamara} disabled={procesando}>
          <Ionicons name="camera" size={28} color="white" />
        </Boton>
        <Boton onPress={abrirGaleria} disabled={procesando}>
          <Ionicons name="cloud-upload" size={28} color="white" />
        </Boton>
      </BarraInferior>
    </Pantalla>
  );
}

// --- STYLES ---
const Pantalla = styled.SafeAreaView`
  flex: 1;
  background-color: #f5f5f5;
  padding-top: 30px;
`;

const Encabezado = styled.View`
  flex-direction: row;
  justify-content: space-between;
  align-items: center;
  padding: 16px;
  background-color: white;
  elevation: 2;
`;

const TituloHeader = styled.Text`
  font-size: 18px;
  font-weight: bold;
  color: #333;
`;

const Burbuja = styled.View<{ esUsuario: boolean }>`
  background-color: ${props => props.esUsuario ? '#E0E0E0' : '#4A90E2'};
  padding: 12px;
  border-radius: 16px;
  margin-bottom: 10px;
  align-self: ${props => props.esUsuario ? 'flex-end' : 'flex-start'};
  max-width: 85%;
  border-top-right-radius: ${props => props.esUsuario ? '4px' : '16px'};
  border-top-left-radius: ${props => props.esUsuario ? '16px' : '4px'};
  flex-direction: row;
  align-items: center;
`;

const TextoBurbuja = styled.Text<{ esUsuario: boolean }>`
  color: ${props => props.esUsuario ? '#333' : '#FFF'};
  font-size: 16px;
`;

const BarraInferior = styled.View`
  flex-direction: row;
  justify-content: space-around;
  align-items: center;
  padding: 12px;
  background-color: #333;
  position: absolute;
  bottom: 0;
  left: 0;
  right: 0;
  height: 100px;
  border-top-left-radius: 20px;
  border-top-right-radius: 20px;
`;

const Boton = styled.TouchableOpacity`
  background-color: #555;
  padding: 16px;
  border-radius: 50px;
  opacity: ${props => props.disabled ? 0.5 : 1};
`;