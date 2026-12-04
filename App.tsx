import React, { useState, useEffect } from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createDrawerNavigator } from '@react-navigation/drawer';
import { StatusBar } from 'expo-status-bar';
import * as SQLite from 'expo-sqlite';
import Ionicons from '@expo/vector-icons/Ionicons';

import { setupDatabase, Usuario } from './data/database';
import Login from './Screens/Login';
import Cadastro from './Screens/Cadastro';
import Home from './Screens/Home';
import ListaJogos from './Screens/ListaJogos';
import DetalhesJogo from './Screens/DetalhesJogo';
import FormJogo from './Screens/FormJogo';
import Perfil from './Screens/Perfil';
import Sobre from './Screens/Sobre';

const Stack = createNativeStackNavigator();
const Tab = createBottomTabNavigator();
const Drawer = createDrawerNavigator();

const COR = '#673ab7';

const cabecalho = {
  headerStyle: { backgroundColor: COR },
  headerTintColor: '#fff',
  headerTitleStyle: { fontWeight: 'bold' as const },
};

export default function App() {
  const [banco, setBanco] = useState<SQLite.SQLiteDatabase | null>(null);
  const [usuarioLogado, setUsuarioLogado] = useState<Usuario | null>(null);

  useEffect(() => {
    async function iniciarBanco() {
      const db = await setupDatabase();
      setBanco(db);
    }
    iniciarBanco();
  }, []);

  return (
    <NavigationContainer>
      <StatusBar style="light" />
      {usuarioLogado ? (
        <Drawer.Navigator screenOptions={{ ...cabecalho, drawerActiveTintColor: COR }}>
          <Drawer.Screen
            name="Inicio"
            options={{
              title: 'Início',
              drawerIcon: ({ color, size }: { color: string; size: number }) => (
                <Ionicons name="home" size={size} color={color} />
              ),
            }}
          >
            {() => (
              <Tab.Navigator
                screenOptions={({ route }) => ({
                  headerShown: false,
                  tabBarActiveTintColor: COR,
                  tabBarInactiveTintColor: '#999',
                  tabBarIcon: ({ focused, color, size }) => {
                    let iconName: keyof typeof Ionicons.glyphMap;
                    if (route.name === 'Home') {
                      iconName = focused ? 'home' : 'home-outline';
                    } else if (route.name === 'Jogos') {
                      iconName = focused ? 'game-controller' : 'game-controller-outline';
                    } else {
                      iconName = focused ? 'add-circle' : 'add-circle-outline';
                    }
                    return <Ionicons name={iconName} size={size} color={color} />;
                  },
                })}
              >
                <Tab.Screen name="Home" options={{ title: 'Início' }}>
                  {() => <Home banco={banco} usuario={usuarioLogado} />}
                </Tab.Screen>
                <Tab.Screen name="Jogos" options={{ title: 'Jogos' }}>
                  {() => (
                    <Stack.Navigator screenOptions={cabecalho}>
                      <Stack.Screen
                        name="ListaJogos"
                        options={{ title: 'Meus Jogos', headerShown: false }}
                      >
                        {(props) => <ListaJogos {...props} banco={banco} usuario={usuarioLogado} />}
                      </Stack.Screen>
                      <Stack.Screen name="DetalhesJogo" options={{ title: 'Detalhes' }}>
                        {(props) => <DetalhesJogo {...props} banco={banco} />}
                      </Stack.Screen>
                      <Stack.Screen
                        name="FormJogo"
                        options={({ route }) => ({
                          title: (route.params as { jogoId?: number })?.jogoId
                            ? 'Editar jogo'
                            : 'Adicionar jogo',
                        })}
                      >
                        {(props) => <FormJogo {...props} banco={banco} usuario={usuarioLogado} />}
                      </Stack.Screen>
                    </Stack.Navigator>
                  )}
                </Tab.Screen>
                <Tab.Screen
                  name="Adicionar"
                  options={{ title: 'Adicionar' }}
                  listeners={({ navigation }) => ({
                    tabPress: (e) => {
                      e.preventDefault();
                      navigation.navigate('Jogos', { screen: 'FormJogo', params: {} });
                    },
                  })}
                >
                  {() => null}
                </Tab.Screen>
              </Tab.Navigator>
            )}
          </Drawer.Screen>
          <Drawer.Screen
            name="Perfil"
            options={{
              title: 'Perfil',
              drawerIcon: ({ color, size }: { color: string; size: number }) => (
                <Ionicons name="person" size={size} color={color} />
              ),
            }}
          >
            {() => (
              <Perfil
                banco={banco}
                usuario={usuarioLogado}
                onLogout={() => setUsuarioLogado(null)}
              />
            )}
          </Drawer.Screen>
          <Drawer.Screen
            name="Sobre"
            options={{
              title: 'Sobre',
              drawerIcon: ({ color, size }: { color: string; size: number }) => (
                <Ionicons name="information-circle" size={size} color={color} />
              ),
            }}
          >
            {() => <Sobre />}
          </Drawer.Screen>
        </Drawer.Navigator>
      ) : (
        <Stack.Navigator screenOptions={cabecalho}>
          <Stack.Screen name="Login" options={{ title: 'Entrar' }}>
            {(props) => <Login {...props} banco={banco} onLogin={setUsuarioLogado} />}
          </Stack.Screen>
          <Stack.Screen name="Cadastro" options={{ title: 'Criar conta' }}>
            {(props) => <Cadastro {...props} banco={banco} onLogin={setUsuarioLogado} />}
          </Stack.Screen>
        </Stack.Navigator>
      )}
    </NavigationContainer>
  );
}
