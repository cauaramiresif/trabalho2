import React, { useState, useCallback } from 'react';
import { View, Text, StyleSheet, ScrollView } from 'react-native';
import Ionicons from '@expo/vector-icons/Ionicons';
import { useFocusEffect } from '@react-navigation/native';
import * as SQLite from 'expo-sqlite';
import { dbService, Jogo, Usuario } from '../data/database';

interface Props {
  banco: SQLite.SQLiteDatabase | null;
  usuario: Usuario | null;
}

export default function Home({ banco, usuario }: Props) {
  const [jogos, setJogos] = useState<Jogo[]>([]);

  useFocusEffect(
    useCallback(() => {
      async function carregar() {
        if (!banco || !usuario) return;
        const lista = await dbService.getAllJogosPorUsuario(banco, usuario.id);
        setJogos(lista);
      }
      carregar();
    }, [banco, usuario])
  );

  const zerados = jogos.filter((j) => j.status === 'zerado').length;
  const jogando = jogos.filter((j) => j.status === 'jogando').length;
  const desejos = jogos.filter((j) => j.status === 'desejo').length;
  const recentes = jogos.slice(0, 5);

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.conteudo}>
      <Text style={styles.saudacao}>Olá, {usuario?.nome}!</Text>
      <Text style={styles.subtitulo}>Bem-vindo à sua Biblioteca de Jogos</Text>

      <View style={styles.cartoes}>
        <View style={[styles.cartao, styles.cartaoZerado]}>
          <Ionicons name="checkmark-circle" size={32} color="#fff" />
          <Text style={styles.numeroCartao}>{zerados}</Text>
          <Text style={styles.labelCartao}>Zerados</Text>
        </View>
        <View style={[styles.cartao, styles.cartaoJogando]}>
          <Ionicons name="play-circle" size={32} color="#fff" />
          <Text style={styles.numeroCartao}>{jogando}</Text>
          <Text style={styles.labelCartao}>Jogando</Text>
        </View>
        <View style={[styles.cartao, styles.cartaoDesejo]}>
          <Ionicons name="heart-circle" size={32} color="#fff" />
          <Text style={styles.numeroCartao}>{desejos}</Text>
          <Text style={styles.labelCartao}>Desejos</Text>
        </View>
      </View>

      <View style={styles.resumo}>
        <Ionicons name="albums" size={24} color="#673ab7" />
        <Text style={styles.textoResumo}>
          {jogos.length} {jogos.length === 1 ? 'jogo cadastrado' : 'jogos cadastrados'}
        </Text>
      </View>

      <Text style={styles.tituloSecao}>Adicionados recentemente</Text>
      {recentes.length === 0 ? (
        <View style={styles.vazio}>
          <Ionicons name="game-controller-outline" size={48} color="#ccc" />
          <Text style={styles.textoVazio}>Nenhum jogo ainda.{'\n'}Use a aba Adicionar.</Text>
        </View>
      ) : (
        recentes.map((jogo) => (
          <View key={jogo.id} style={styles.itemRecente}>
            <View style={styles.infoRecente}>
              <Text style={styles.nomeRecente}>{jogo.nome}</Text>
              <Text style={styles.detalheRecente}>
                {jogo.genero} • {jogo.plataforma}
              </Text>
            </View>
            <View style={[styles.badge, corStatus(jogo.status)]}>
              <Text style={styles.textoBadge}>{rotuloStatus(jogo.status)}</Text>
            </View>
          </View>
        ))
      )}
    </ScrollView>
  );
}

function rotuloStatus(status: string): string {
  if (status === 'zerado') return 'Zerado';
  if (status === 'jogando') return 'Jogando';
  return 'Desejo';
}

function corStatus(status: string) {
  if (status === 'zerado') return styles.badgeZerado;
  if (status === 'jogando') return styles.badgeJogando;
  return styles.badgeDesejo;
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  conteudo: {
    padding: 20,
    paddingBottom: 40,
  },
  saudacao: {
    fontSize: 26,
    fontWeight: 'bold',
    color: '#333',
  },
  subtitulo: {
    fontSize: 16,
    color: '#666',
    marginBottom: 20,
  },
  cartoes: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 20,
  },
  cartao: {
    flex: 1,
    marginHorizontal: 4,
    padding: 16,
    borderRadius: 12,
    alignItems: 'center',
  },
  cartaoZerado: {
    backgroundColor: '#4caf50',
  },
  cartaoJogando: {
    backgroundColor: '#2196f3',
  },
  cartaoDesejo: {
    backgroundColor: '#ff9800',
  },
  numeroCartao: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#fff',
    marginTop: 4,
  },
  labelCartao: {
    fontSize: 13,
    color: '#fff',
    fontWeight: '600',
  },
  resumo: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    padding: 16,
    borderRadius: 12,
    marginBottom: 24,
    elevation: 2,
  },
  textoResumo: {
    fontSize: 16,
    color: '#333',
    marginLeft: 12,
    fontWeight: '500',
  },
  tituloSecao: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 12,
  },
  itemRecente: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    padding: 14,
    borderRadius: 10,
    marginBottom: 8,
    elevation: 1,
  },
  infoRecente: {
    flex: 1,
  },
  nomeRecente: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
  },
  detalheRecente: {
    fontSize: 13,
    color: '#777',
    marginTop: 2,
  },
  badge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
  },
  badgeZerado: {
    backgroundColor: '#e8f5e9',
  },
  badgeJogando: {
    backgroundColor: '#e3f2fd',
  },
  badgeDesejo: {
    backgroundColor: '#fff3e0',
  },
  textoBadge: {
    fontSize: 12,
    fontWeight: '600',
    color: '#333',
  },
  vazio: {
    alignItems: 'center',
    padding: 32,
    backgroundColor: '#fff',
    borderRadius: 12,
  },
  textoVazio: {
    fontSize: 14,
    color: '#999',
    textAlign: 'center',
    marginTop: 8,
  },
});
