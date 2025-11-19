import React, { useState } from "react";
import { Alert } from "react-native";
import styled from "styled-components/native";
import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import * as ImagePicker from "expo-image-picker"; // Importamos la librería

export default function Index() {
  const router = useRouter();
  const [videoUri, setVideoUri] = useState(null); // Estado para guardar el video seleccionado


  // Función para abrir la Galería
  const abrirGaleria = async () => {
    // Pedir permisos
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert('Permiso denegado', 'Necesitamos permiso para acceder a tus videos.');
      return;
    }

    // Abrir selector
    const resultado = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Videos, // Solo videos
      allowsEditing: true,
      quality: 1,
    });

    if (!resultado.canceled) {
      procesarVideo(resultado.assets[0].uri);
    }
  };

  // Función para abrir la Cámara
  const abrirCamara = async () => {
    // Pedir permisos
    const { status } = await ImagePicker.requestCameraPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert('Permiso denegado', 'Necesitamos permiso para usar la cámara.');
      return;
    }

    // Abrir cámara
    const resultado = await ImagePicker.launchCameraAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Videos, // Solo videos
      allowsEditing: true,
      quality: 1,
    });

    if (!resultado.canceled) {
      procesarVideo(resultado.assets[0].uri);
    }
  };

  // Función auxiliar para manejar lo que pasa después de tener el video
  const procesarVideo = (uri) => {
    setVideoUri(uri);
    console.log("Video seleccionado:", uri);
    Alert.alert("¡Video Cargado!", "El video se ha seleccionado correctamente.");

    // Aquí iría tu lógica para enviarlo a la API o mostrarlo en el chat
  };

  return (
    <Pantalla>
          {videoUri && (
        <Burbuja style={{ backgroundColor: '#4CAF50', alignSelf: 'flex-end' }}>
          <TextoBurbuja>Video listo para enviar ✅</TextoBurbuja>
        </Burbuja>
      )}

      <BarraInferior>
        {/* Botón Cámara */}
        <Boton onPress={abrirCamara}>
          <Ionicons name="camera" size={28} color="white" />
        </Boton>
        
        {/* Botón Galería */}
        <Boton onPress={abrirGaleria}>
          <Ionicons name="cloud-upload" size={28} color="white" />
        </Boton>
      </BarraInferior>
    </Pantalla>
  );
}

// --- ESTILOS ---

const Pantalla = styled.View`
  flex: 1;
  background-color: #f5f5f5;
  padding: 16px;
`;

const Encabezado = styled.View`
  flex-direction: row;
  justify-content: space-between;
  align-items: center;
`;

const MenuIcon = styled.TouchableOpacity`
  padding: 8px;
`;

const Perfil = styled.Image`
  width: 40px;
  height: 40px;
  border-radius: 20px;
`;

const VideoIcono = styled.View`
  width: 100px;
  height: 100px;
  background-color: #ccc;
  border-radius: 16px;
  justify-content: center;
  align-items: center;
  align-self: center;
  margin: 20px 0;
  position: relative;
  /* Nota: left: 120px puede sacar el elemento de pantalla en móviles pequeños */
  left: 80px; 
`;

const Burbuja = styled.View`
  background-color: #007aff;
  padding: 12px;
  border-radius: 16px;
  margin-bottom: 10px;
  align-self: flex-start;
  max-width: 80%;
`;

const TextoBurbuja = styled.Text`
  color: white;
  font-size: 16px;
`;

const BarraInferior = styled.View`
  flex-direction: row;
  justify-content: space-around;
  align-items: center;
  padding: 12px;
  background-color: #333;
  position: absolute;
  bottom: 0px;
  left: 0;
  right: 0;
  height: 120px;
  border-top-left-radius: 20px;
  border-top-right-radius: 20px;
`;

const Boton = styled.TouchableOpacity`
  background-color: #555;
  padding: 16px;
  border-radius: 50px;
`;