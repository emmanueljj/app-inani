import { Drawer } from "expo-router/drawer";
import { DrawerContentScrollView, DrawerItem } from "@react-navigation/drawer";
import { Ionicons } from "@expo/vector-icons";
import { useEffect, useState } from "react";
import { router, usePathname } from "expo-router";
import { View, Text, ActivityIndicator, Image, Alert } from "react-native";
// Corregimos la ruta para apuntar al archivo que ya tienes en la raíz
import { supabase } from "../lib/supabaseClient"; 

function CustomDrawerContent(props: any) {
  const [conversaciones, setConversaciones] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const pathname = usePathname();

  useEffect(() => {
    const fetchConversaciones = async () => {
      try {
        const { data, error } = await supabase
          .from("conversaciones")
          .select("id_conversacion, titulo")
          .order("created_at", { ascending: false });

        if (error) throw error;
        setConversaciones(data || []);
      } catch (error) {
        console.error("Error cargando conversaciones:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchConversaciones();
  }, []);

  const crearConversacion = async () => {
    try {
      // Insertamos y solicitamos el registro creado (.single() es clave)
      const { data, error } = await supabase
        .from("conversaciones")
        .insert([{ titulo: "Nueva conversación" }])
        .select("id_conversacion, titulo")
        .single();

      if (error) throw error;

      // Actualizamos la lista localmente al instante
      setConversaciones((prev) => [data, ...prev]);

      // Navegamos al nuevo chat
      router.push({
        pathname: "/conversacion/[id]",
        params: { id: data.id_conversacion },
      });
    } catch (error) {
      Alert.alert("Error", "No se pudo crear la conversación");
      console.error(error);
    }
  };

  return (
    <DrawerContentScrollView {...props}>
      <View
        style={{
          padding: 20,
          borderBottomWidth: 1,
          borderBottomColor: "#eee",
          marginBottom: 10,
        }}
      >
        <Image
          source={{ uri: "https://api.dicebear.com/7.x/avataaars/png?seed=Felix" }}
          style={{ width: 60, height: 60, borderRadius: 30, marginBottom: 10 }}
        />
        <Text style={{ fontWeight: "bold", fontSize: 18 }}>Mis Chats</Text>
      </View>

      <DrawerItem
        label="Nueva Conversación"
        icon={({ color, size }) => (
          <Ionicons name="add-circle-outline" size={22} color={color} />
        )}
        onPress={crearConversacion}
        activeTintColor="#4A90E2"
      />

      <View style={{ paddingHorizontal: 20, paddingVertical: 10 }}>
        <Text style={{ color: "#888", fontWeight: "600" }}>HISTORIAL</Text>
      </View>

      {loading ? (
        <ActivityIndicator color="#4A90E2" style={{ margin: 20 }} />
      ) : (
        conversaciones.map((conv) => (
          <DrawerItem
            key={conv.id_conversacion}
            label={conv.titulo || `Conversación ${conv.id_conversacion}`}
            icon={({ color }) => (
              <Ionicons
                name="chatbubble-ellipses-outline"
                size={22}
                color={color}
              />
            )}
            focused={pathname === `/conversacion/${conv.id_conversacion}`}
            activeTintColor="#4A90E2"
            onPress={() =>
              router.push({
                pathname: "/conversacion/[id]",
                params: { id: conv.id_conversacion },
              })
            }
          />
        ))
      )}
    </DrawerContentScrollView>
  );
}

export default function Layout() {
  return (
    <Drawer
      drawerContent={(props) => <CustomDrawerContent {...props} />}
      screenOptions={{ 
        drawerType: "front",
        headerShown: true, // Mantenemos esto TRUE para la pantalla de inicio (Index)
        headerStyle: { backgroundColor: '#FFF' },
        headerTintColor: '#333',
      }}
    >
      <Drawer.Screen
        name="index"
        options={{
          title: "Inicio",
          drawerItemStyle: { display: "none" },
        }}
      />

      {/* 👇 AQUÍ ESTÁ EL CAMBIO: headerShown: false */}
      <Drawer.Screen
        name="conversacion/[id]"
        options={{
          title: "Chat",
          headerShown: false, // Ocultamos la barra del sistema SOLO en el chat
          drawerItemStyle: { display: "none" },
        }}
      />
    </Drawer>
  );
}