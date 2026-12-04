import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Alert,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
} from 'react-native';
import Ionicons from '@expo/vector-icons/Ionicons';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import type { ParamListBase } from '@react-navigation/native';
import * as SQLite from 'expo-sqlite';
import { dbService, Usuario } from '../data/database';

type Props = NativeStackScreenProps<ParamListBase> & {
  banco: SQLite.SQLiteDatabase | null;
  onLogin: (usuario: Usuario) => void;
};

export default function Login({ navigation, banco, onLogin }: Props) {
  const [email, setEmail] = useState('');
  const [senha, setSenha] = useState('');
  const [mostrarSenha, setMostrarSenha] = useState(false);

  async function entrar() {
    if (!banco) {
      Alert.alert('Aguarde', 'Banco de dados ainda carregando. Tente novamente em instantes.');
      return;
    }
    if (email.trim() === '' || senha.trim() === '') {
      Alert.alert('Atenção', 'Preencha email e senha.');
      return;
    }
    try {
      const usuario = await dbService.buscarUsuarioPorEmail(banco, email.trim().toLowerCase());
      if (!usuario) {
        Alert.alert('Erro', 'Usuário não encontrado. Toque em "Criar conta".');
        return;
      }
      if (usuario.senha !== senha) {
        Alert.alert('Erro', 'Senha incorreta.');
        return;
      }
      onLogin(usuario);
    } catch (erro) {
      Alert.alert('Erro no banco', String(erro));
    }
  }

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
        <Ionicons name="game-controller" size={80} color="#673ab7" />
        <Text style={styles.titulo}>Biblioteca de Jogos</Text>
        <Text style={styles.subtitulo}>Seu catálogo de jogos</Text>

        <View style={styles.campo}>
          <Text style={styles.label}>Email</Text>
          <TextInput
            style={styles.input}
            value={email}
            onChangeText={setEmail}
            placeholder="seu@email.com"
            placeholderTextColor="#999"
            keyboardType="email-address"
            autoCapitalize="none"
            autoCorrect={false}
          />
        </View>

        <View style={styles.campo}>
          <Text style={styles.label}>Senha</Text>
          <View style={styles.inputSenha}>
            <TextInput
              style={styles.inputFlex}
              value={senha}
              onChangeText={setSenha}
              placeholder="••••••"
              placeholderTextColor="#999"
              secureTextEntry={!mostrarSenha}
            />
            <TouchableOpacity onPress={() => setMostrarSenha(!mostrarSenha)} style={styles.iconeSenha}>
              <Ionicons name={mostrarSenha ? 'eye-off' : 'eye'} size={20} color="#673ab7" />
            </TouchableOpacity>
          </View>
        </View>

        <TouchableOpacity style={styles.botao} onPress={entrar}>
          <Text style={styles.textoBotao}>Entrar</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.botaoSecundario}
          onPress={() => navigation.navigate('Cadastro')}
        >
          <Text style={styles.textoBotaoSecundario}>Não tem conta? Criar conta</Text>
        </TouchableOpacity>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  scroll: {
    flexGrow: 1,
    justifyContent: 'center',
    padding: 24,
  },
  titulo: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#673ab7',
    textAlign: 'center',
    marginTop: 8,
  },
  subtitulo: {
    fontSize: 16,
    color: '#666',
    textAlign: 'center',
    marginBottom: 32,
  },
  campo: {
    marginBottom: 16,
  },
  label: {
    fontSize: 14,
    color: '#333',
    marginBottom: 6,
    fontWeight: '600',
  },
  input: {
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
  },
  inputSenha: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    paddingHorizontal: 12,
  },
  inputFlex: {
    flex: 1,
    paddingVertical: 12,
    fontSize: 16,
  },
  iconeSenha: {
    padding: 8,
  },
  botao: {
    backgroundColor: '#673ab7',
    padding: 14,
    borderRadius: 8,
    alignItems: 'center',
    marginTop: 8,
  },
  textoBotao: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
  botaoSecundario: {
    padding: 14,
    alignItems: 'center',
    marginTop: 8,
  },
  textoBotaoSecundario: {
    color: '#673ab7',
    fontSize: 16,
    fontWeight: '600',
  },
});
