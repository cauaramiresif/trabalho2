import React, { useState, useCallback } from 'react';
import { View, Text, FlatList, TouchableOpacity, StyleSheet } from 'react-native';
import Ionicons from '@expo/vector-icons/Ionicons';
import { useFocusEffect } from '@react-navigation/native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import type { ParamListBase } from '@react-navigation/native';
import * as SQLite from 'expo-sqlite';
import { dbService, Jogo, StatusJogo, Usuario } from '../data/database';

type Props = NativeStackScreenProps<ParamListBase> & {
  banco: SQLite.SQLiteDatabase | null;
  usuario: Usuario | null;
};

type Filtro = 'todos' | StatusJogo;

export default function ListaJogos({ navigation, banco, usuario }: Props) {
  const [jogos, setJogos] = useState<Jogo[]>([]);
  const [filtro, setFiltro] = useState<Filtro>('todos');

  const carregar = useCallback(async () => {
    if (!banco || !usuario) return;
    const lista = await dbService.getAllJogosPorUsuario(banco, usuario.id);
    setJogos(lista);
  }, [banco, usuario]);

  useFocusEffect(
    useCallback(() => {
      carregar();
    }, [carregar])
  );

  const jogosFiltrados = filtro === 'todos' ? jogos : jogos.filter((j) => j.status === filtro);

  function abrirDetalhes(jogoId: number) {
    navigation.navigate('DetalhesJogo', { jogoId });
  }

  return (
    <View style={styles.container}>
      <View style={styles.filtros}>
        <BotaoFiltro label="Todos" ativo={filtro === 'todos'} onPress={() => setFiltro('todos')} />
        <BotaoFiltro label="Zerados" ativo={filtro === 'zerado'} onPress={() => setFiltro('zerado')} />
        <BotaoFiltro label="Jogando" ativo={filtro === 'jogando'} onPress={() => setFiltro('jogando')} />
        <BotaoFiltro label="Desejos" ativo={filtro === 'desejo'} onPress={() => setFiltro('desejo')} />
      </View>

      <FlatList
        data={jogosFiltrados}
        keyExtractor={(item) => item.id.toString()}
        contentContainerStyle={jogosFiltrados.length === 0 ? styles.listaVazia : styles.lista}
        ListEmptyComponent={
          <View style={styles.vazio}>
            <Ionicons name="search-outline" size={48} color="#ccc" />
            <Text style={styles.textoVazio}>Nenhum jogo encontrado.</Text>
          </View>
        }
        renderItem={({ item }) => (
          <TouchableOpacity style={styles.cartao} onPress={() => abrirDetalhes(item.id)}>
            <View style={styles.iconeContainer}>
              <Ionicons name="game-controller" size={28} color="#673ab7" />
            </View>
            <View style={styles.info}>
              <Text style={styles.nome}>{item.nome}</Text>
              <Text style={styles.detalhe}>
                {item.genero} • {item.plataforma}
              </Text>
              <View style={[styles.badge, corStatus(item.status)]}>
                <Text style={styles.textoBadge}>{rotuloStatus(item.status)}</Text>
              </View>
            </View>
            <Ionicons name="chevron-forward" size={20} color="#bbb" />
          </TouchableOpacity>
        )}
      />

      <TouchableOpacity style={styles.fab} onPress={() => navigation.navigate('FormJogo', {})}>
        <Ionicons name="add" size={32} color="#fff" />
      </TouchableOpacity>
    </View>
  );
}

function BotaoFiltro({ label, ativo, onPress }: { label: string; ativo: boolean; onPress: () => void }) {
  return (
    <TouchableOpacity style={[styles.botaoFiltro, ativo && styles.botaoFiltroAtivo]} onPress={onPress}>
      <Text style={[styles.textoFiltro, ativo && styles.textoFiltroAtivo]}>{label}</Text>
    </TouchableOpacity>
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
  filtros: {
    flexDirection: 'row',
    padding: 12,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
  botaoFiltro: {
    flex: 1,
    paddingVertical: 8,
    paddingHorizontal: 4,
    marginHorizontal: 3,
    borderRadius: 16,
    backgroundColor: '#f0f0f0',
    alignItems: 'center',
  },
  botaoFiltroAtivo: {
    backgroundColor: '#673ab7',
  },
  textoFiltro: {
    fontSize: 13,
    color: '#666',
    fontWeight: '600',
  },
  textoFiltroAtivo: {
    color: '#fff',
  },
  lista: {
    padding: 12,
    paddingBottom: 96,
  },
  listaVazia: {
    flexGrow: 1,
    justifyContent: 'center',
  },
  cartao: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    padding: 14,
    borderRadius: 12,
    marginBottom: 10,
    elevation: 2,
  },
  iconeContainer: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: '#ede7f6',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  info: {
    flex: 1,
  },
  nome: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
  },
  detalhe: {
    fontSize: 13,
    color: '#777',
    marginVertical: 4,
  },
  badge: {
    alignSelf: 'flex-start',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 10,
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
    fontSize: 11,
    fontWeight: '600',
    color: '#333',
  },
  vazio: {
    alignItems: 'center',
    padding: 32,
  },
  textoVazio: {
    fontSize: 14,
    color: '#999',
    marginTop: 8,
  },
  fab: {
    position: 'absolute',
    right: 20,
    bottom: 20,
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: '#673ab7',
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 4,
  },
});
