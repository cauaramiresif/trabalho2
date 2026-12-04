import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Alert,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import Ionicons from '@expo/vector-icons/Ionicons';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import type { ParamListBase } from '@react-navigation/native';
import * as SQLite from 'expo-sqlite';
import { dbService, StatusJogo, Usuario } from '../data/database';

type Props = NativeStackScreenProps<ParamListBase> & {
  banco: SQLite.SQLiteDatabase | null;
  usuario: Usuario | null;
};

const GENEROS = ['Ação', 'Aventura', 'RPG', 'FPS', 'Corrida', 'Esporte', 'Estratégia', 'Plataforma', 'Puzzle', 'Terror', 'Simulação', 'Outro'];
const PLATAFORMAS = ['PC', 'PlayStation', 'Xbox', 'Nintendo Switch', 'Mobile', 'Outro'];

export default function FormJogo({ route, navigation, banco, usuario }: Props) {
  const jogoId = (route.params as { jogoId?: number } | undefined)?.jogoId;
  const ehEdicao = jogoId !== undefined;

  const [nome, setNome] = useState('');
  const [genero, setGenero] = useState(GENEROS[0]);
  const [plataforma, setPlataforma] = useState(PLATAFORMAS[0]);
  const [status, setStatus] = useState<StatusJogo>('desejo');
  const [descricao, setDescricao] = useState('');
  const [salvando, setSalvando] = useState(false);

  useEffect(() => {
    if (ehEdicao && banco) {
      const db = banco;
      async function carregarJogo() {
        const jogo = await dbService.getJogoPorId(db, jogoId!);
        if (jogo) {
          setNome(jogo.nome);
          setGenero(jogo.genero);
          setPlataforma(jogo.plataforma);
          setStatus(jogo.status);
          setDescricao(jogo.descricao ?? '');
        }
      }
      carregarJogo();
    }
  }, [ehEdicao, banco, jogoId]);

  async function salvar() {
    if (!banco || !usuario) return;
    if (nome.trim() === '') {
      Alert.alert('Atenção', 'Informe o nome do jogo.');
      return;
    }
    setSalvando(true);
    try {
      if (ehEdicao) {
        await dbService.updateJogo(banco, jogoId!, nome.trim(), genero, plataforma, status, descricao.trim());
      } else {
        await dbService.createJogo(banco, usuario.id, nome.trim(), genero, plataforma, status, descricao.trim());
      }
      navigation.goBack();
    } catch {
      Alert.alert('Erro', 'Não foi possível salvar o jogo.');
    } finally {
      setSalvando(false);
    }
  }

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView contentContainerStyle={styles.conteudo} keyboardShouldPersistTaps="handled">
        <View style={styles.campo}>
          <Text style={styles.label}>Nome *</Text>
          <TextInput
            style={styles.input}
            value={nome}
            onChangeText={setNome}
            placeholder="Ex.: The Witcher 3"
            placeholderTextColor="#999"
          />
        </View>

        <View style={styles.campo}>
          <Text style={styles.label}>Gênero</Text>
          <View style={styles.chips}>
            {GENEROS.map((g) => (
              <TouchableOpacity
                key={g}
                style={[styles.chip, genero === g && styles.chipAtivo]}
                onPress={() => setGenero(g)}
              >
                <Text style={[styles.textoChip, genero === g && styles.textoChipAtivo]}>{g}</Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        <View style={styles.campo}>
          <Text style={styles.label}>Plataforma</Text>
          <View style={styles.chips}>
            {PLATAFORMAS.map((p) => (
              <TouchableOpacity
                key={p}
                style={[styles.chip, plataforma === p && styles.chipAtivo]}
                onPress={() => setPlataforma(p)}
              >
                <Text style={[styles.textoChip, plataforma === p && styles.textoChipAtivo]}>{p}</Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        <View style={styles.campo}>
          <Text style={styles.label}>Status</Text>
          <View style={styles.statusLinha}>
            <BotaoStatus
              label="Zerado"
              icone="checkmark-circle"
              cor="#4caf50"
              ativo={status === 'zerado'}
              onPress={() => setStatus('zerado')}
            />
            <BotaoStatus
              label="Jogando"
              icone="play-circle"
              cor="#2196f3"
              ativo={status === 'jogando'}
              onPress={() => setStatus('jogando')}
            />
            <BotaoStatus
              label="Desejo"
              icone="heart-circle"
              cor="#ff9800"
              ativo={status === 'desejo'}
              onPress={() => setStatus('desejo')}
            />
          </View>
        </View>

        <View style={styles.campo}>
          <Text style={styles.label}>Descrição</Text>
          <TextInput
            style={[styles.input, styles.textarea]}
            value={descricao}
            onChangeText={setDescricao}
            placeholder="Conte o que achou do jogo, progresso, etc."
            placeholderTextColor="#999"
            multiline
            numberOfLines={4}
            textAlignVertical="top"
          />
        </View>

        <TouchableOpacity
          style={[styles.botaoSalvar, salvando && styles.botaoDesabilitado]}
          onPress={salvar}
          disabled={salvando}
        >
          <Ionicons name="save-outline" size={20} color="#fff" />
          <Text style={styles.textoBotao}>
            {salvando ? 'Salvando...' : ehEdicao ? 'Salvar alterações' : 'Adicionar jogo'}
          </Text>
        </TouchableOpacity>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

function BotaoStatus({
  label,
  icone,
  cor,
  ativo,
  onPress,
}: {
  label: string;
  icone: keyof typeof Ionicons.glyphMap;
  cor: string;
  ativo: boolean;
  onPress: () => void;
}) {
  return (
    <TouchableOpacity
      style={[styles.botaoStatus, ativo && { backgroundColor: cor, borderColor: cor }]}
      onPress={onPress}
    >
      <Ionicons name={icone} size={22} color={ativo ? '#fff' : cor} />
      <Text style={[styles.textoStatus, ativo && styles.textoStatusAtivo]}>{label}</Text>
    </TouchableOpacity>
  );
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
  campo: {
    marginBottom: 20,
  },
  label: {
    fontSize: 14,
    color: '#333',
    fontWeight: '600',
    marginBottom: 8,
  },
  input: {
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
  },
  textarea: {
    minHeight: 100,
    paddingTop: 12,
  },
  chips: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  chip: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: '#ddd',
    marginRight: 6,
    marginBottom: 6,
  },
  chipAtivo: {
    backgroundColor: '#673ab7',
    borderColor: '#673ab7',
  },
  textoChip: {
    fontSize: 13,
    color: '#666',
    fontWeight: '500',
  },
  textoChipAtivo: {
    color: '#fff',
  },
  statusLinha: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  botaoStatus: {
    flex: 1,
    alignItems: 'center',
    padding: 12,
    marginHorizontal: 4,
    borderRadius: 10,
    backgroundColor: '#fff',
    borderWidth: 2,
    borderColor: '#ddd',
  },
  textoStatus: {
    fontSize: 13,
    color: '#666',
    fontWeight: '600',
    marginTop: 4,
  },
  textoStatusAtivo: {
    color: '#fff',
  },
  botaoSalvar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#673ab7',
    padding: 14,
    borderRadius: 10,
    marginTop: 8,
  },
  botaoDesabilitado: {
    opacity: 0.6,
  },
  textoBotao: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
    marginLeft: 8,
  },
});
