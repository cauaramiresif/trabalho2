import React, { useState, useEffect, useCallback } from 'react';
import { View, Text, ScrollView, TouchableOpacity, StyleSheet, Alert } from 'react-native';
import Ionicons from '@expo/vector-icons/Ionicons';
import * as Speech from 'expo-speech';
import { useFocusEffect } from '@react-navigation/native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import type { ParamListBase } from '@react-navigation/native';
import * as SQLite from 'expo-sqlite';
import { dbService, Jogo } from '../data/database';

type Props = NativeStackScreenProps<ParamListBase> & {
  banco: SQLite.SQLiteDatabase | null;
};

export default function DetalhesJogo({ route, navigation, banco }: Props) {
  const { jogoId } = route.params as { jogoId: number };
  const [jogo, setJogo] = useState<Jogo | null>(null);
  const [falando, setFalando] = useState(false);

  useFocusEffect(
    useCallback(() => {
      async function carregar() {
        if (!banco) return;
        const encontrado = await dbService.getJogoPorId(banco, jogoId);
        setJogo(encontrado);
      }
      carregar();
    }, [banco, jogoId])
  );

  useEffect(() => {
    return () => {
      Speech.stop();
    };
  }, []);

  function ouvirDescricao() {
    if (!jogo) return;
    if (falando) {
      Speech.stop();
      setFalando(false);
      return;
    }
    const texto =
      jogo.descricao && jogo.descricao.trim() !== ''
        ? `${jogo.nome}. ${jogo.descricao}`
        : `${jogo.nome}. Jogo de ${jogo.genero} para ${jogo.plataforma}. Status: ${rotuloStatus(jogo.status)}.`;
    Speech.speak(texto, {
      language: 'pt-BR',
      pitch: 1.0,
      rate: 1.0,
      onDone: () => setFalando(false),
      onStopped: () => setFalando(false),
      onError: () => setFalando(false),
    });
    setFalando(true);
  }

  function confirmarExclusao() {
    if (!jogo || !banco) return;
    Alert.alert('Excluir jogo', `Deseja remover "${jogo.nome}" da sua lista?`, [
      { text: 'Cancelar', style: 'cancel' },
      {
        text: 'Excluir',
        style: 'destructive',
        onPress: async () => {
          await dbService.deleteJogo(banco, jogo.id);
          navigation.goBack();
        },
      },
    ]);
  }

  if (!jogo) {
    return (
      <View style={styles.carregando}>
        <Text style={styles.textoCarregando}>Carregando...</Text>
      </View>
    );
  }

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.conteudo}>
      <View style={styles.cabecalho}>
        <View style={styles.iconeGrande}>
          <Ionicons name="game-controller" size={48} color="#673ab7" />
        </View>
        <Text style={styles.nome}>{jogo.nome}</Text>
        <View style={[styles.badge, corStatus(jogo.status)]}>
          <Text style={styles.textoBadge}>{rotuloStatus(jogo.status)}</Text>
        </View>
      </View>

      <View style={styles.secao}>
        <Text style={styles.label}>Gênero</Text>
        <Text style={styles.valor}>{jogo.genero}</Text>
      </View>

      <View style={styles.secao}>
        <Text style={styles.label}>Plataforma</Text>
        <Text style={styles.valor}>{jogo.plataforma}</Text>
      </View>

      <View style={styles.secao}>
        <Text style={styles.label}>Descrição</Text>
        <Text style={styles.valor}>
          {jogo.descricao && jogo.descricao.trim() !== '' ? jogo.descricao : 'Sem descrição.'}
        </Text>
      </View>

      <TouchableOpacity style={styles.botaoSpeech} onPress={ouvirDescricao}>
        <Ionicons name={falando ? 'stop-circle' : 'volume-high'} size={22} color="#fff" />
        <Text style={styles.textoBotao}>{falando ? 'Parar narração' : 'Ouvir descrição'}</Text>
      </TouchableOpacity>

      <View style={styles.acoes}>
        <TouchableOpacity
          style={[styles.botaoAcao, styles.botaoEditar]}
          onPress={() => navigation.navigate('FormJogo', { jogoId: jogo.id })}
        >
          <Ionicons name="create-outline" size={20} color="#fff" />
          <Text style={styles.textoAcao}>Editar</Text>
        </TouchableOpacity>
        <TouchableOpacity style={[styles.botaoAcao, styles.botaoExcluir]} onPress={confirmarExclusao}>
          <Ionicons name="trash-outline" size={20} color="#fff" />
          <Text style={styles.textoAcao}>Excluir</Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
}

function rotuloStatus(status: string): string {
  if (status === 'zerado') return 'Zerado';
  if (status === 'jogando') return 'Jogando';
  return 'Lista de desejos';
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
  carregando: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#f5f5f5',
  },
  textoCarregando: {
    fontSize: 16,
    color: '#999',
  },
  cabecalho: {
    alignItems: 'center',
    marginBottom: 24,
  },
  iconeGrande: {
    width: 96,
    height: 96,
    borderRadius: 48,
    backgroundColor: '#ede7f6',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
  },
  nome: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#333',
    textAlign: 'center',
    marginBottom: 8,
  },
  badge: {
    paddingHorizontal: 12,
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
    fontSize: 13,
    fontWeight: '600',
    color: '#333',
  },
  secao: {
    backgroundColor: '#fff',
    padding: 16,
    borderRadius: 12,
    marginBottom: 12,
    elevation: 1,
  },
  label: {
    fontSize: 12,
    color: '#888',
    fontWeight: '600',
    textTransform: 'uppercase',
    marginBottom: 4,
  },
  valor: {
    fontSize: 16,
    color: '#333',
  },
  botaoSpeech: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#673ab7',
    padding: 14,
    borderRadius: 10,
    marginTop: 8,
    marginBottom: 16,
  },
  textoBotao: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
    marginLeft: 8,
  },
  acoes: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  botaoAcao: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 14,
    borderRadius: 10,
    marginHorizontal: 4,
  },
  botaoEditar: {
    backgroundColor: '#2196f3',
  },
  botaoExcluir: {
    backgroundColor: '#e53935',
  },
  textoAcao: {
    color: '#fff',
    fontSize: 15,
    fontWeight: '600',
    marginLeft: 6,
  },
});
