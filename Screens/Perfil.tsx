import React, { useState, useCallback } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Alert } from 'react-native';
import Ionicons from '@expo/vector-icons/Ionicons';
import { useFocusEffect } from '@react-navigation/native';
import * as SQLite from 'expo-sqlite';
import { dbService, Usuario } from '../data/database';

interface Props {
  banco: SQLite.SQLiteDatabase | null;
  usuario: Usuario | null;
  onLogout: () => void;
}

export default function Perfil({ banco, usuario, onLogout }: Props) {
  const [totalJogos, setTotalJogos] = useState(0);

  useFocusEffect(
    useCallback(() => {
      async function carregar() {
        if (!banco || !usuario) return;
        const jogos = await dbService.getAllJogosPorUsuario(banco, usuario.id);
        setTotalJogos(jogos.length);
      }
      carregar();
    }, [banco, usuario])
  );

  function confirmarSaida() {
    Alert.alert('Sair', 'Deseja realmente sair da sua conta?', [
      { text: 'Cancelar', style: 'cancel' },
      {
        text: 'Sair',
        style: 'destructive',
        onPress: onLogout,
      },
    ]);
  }

  if (!usuario) return null;

  return (
    <View style={styles.container}>
      <View style={styles.cabecalho}>
        <View style={styles.avatar}>
          <Text style={styles.inicial}>{usuario.nome.charAt(0).toUpperCase()}</Text>
        </View>
        <Text style={styles.nome}>{usuario.nome}</Text>
        <Text style={styles.email}>{usuario.email}</Text>
      </View>

      <View style={styles.cartao}>
        <View style={styles.linha}>
          <Ionicons name="albums-outline" size={22} color="#673ab7" />
          <Text style={styles.labelLinha}>Jogos cadastrados</Text>
          <Text style={styles.valorLinha}>{totalJogos}</Text>
        </View>
        <View style={styles.linha}>
          <Ionicons name="person-outline" size={22} color="#673ab7" />
          <Text style={styles.labelLinha}>ID do usuário</Text>
          <Text style={styles.valorLinha}>#{usuario.id}</Text>
        </View>
      </View>

      <TouchableOpacity style={styles.botaoSair} onPress={confirmarSaida}>
        <Ionicons name="log-out-outline" size={20} color="#fff" />
        <Text style={styles.textoSair}>Sair da conta</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
    padding: 20,
  },
  cabecalho: {
    alignItems: 'center',
    paddingVertical: 24,
  },
  avatar: {
    width: 88,
    height: 88,
    borderRadius: 44,
    backgroundColor: '#673ab7',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
  },
  inicial: {
    fontSize: 40,
    color: '#fff',
    fontWeight: 'bold',
  },
  nome: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#333',
  },
  email: {
    fontSize: 14,
    color: '#777',
    marginTop: 4,
  },
  cartao: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    marginBottom: 20,
    elevation: 2,
  },
  linha: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  labelLinha: {
    flex: 1,
    fontSize: 15,
    color: '#333',
    marginLeft: 12,
  },
  valorLinha: {
    fontSize: 15,
    fontWeight: '600',
    color: '#673ab7',
  },
  botaoSair: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#e53935',
    padding: 14,
    borderRadius: 10,
  },
  textoSair: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
    marginLeft: 8,
  },
});
