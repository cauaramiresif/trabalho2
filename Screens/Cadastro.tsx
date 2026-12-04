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

export default function Cadastro({ navigation, banco, onLogin }: Props) {
  const [nome, setNome] = useState('');
  const [email, setEmail] = useState('');
  const [senha, setSenha] = useState('');
  const [confirmarSenha, setConfirmarSenha] = useState('');

  async function cadastrar() {
    if (!banco) {
      Alert.alert('Aguarde', 'Banco de dados ainda carregando. Tente novamente em instantes.');
      return;
    }
    if (nome.trim() === '' || email.trim() === '' || senha.trim() === '') {
      Alert.alert('Atenção', 'Preencha todos os campos.');
      return;
    }
    if (senha.length < 4) {
      Alert.alert('Atenção', 'A senha deve ter pelo menos 4 caracteres.');
      return;
    }
    if (senha !== confirmarSenha) {
      Alert.alert('Erro', 'As senhas não conferem.');
      return;
    }
    const emailNormalizado = email.trim().toLowerCase();
    const existente = await dbService.buscarUsuarioPorEmail(banco, emailNormalizado);
    if (existente) {
      Alert.alert('Erro', 'Já existe uma conta com este email.');
      return;
    }
    try {
      const resultado = await dbService.cadastrarUsuario(banco, nome.trim(), emailNormalizado, senha);
      const novoUsuario = await dbService.buscarUsuarioPorId(banco, Number(resultado.lastInsertRowId));
      if (novoUsuario) {
        Alert.alert('Sucesso', 'Conta criada com sucesso!');
        onLogin(novoUsuario);
      }
    } catch {
      Alert.alert('Erro', 'Não foi possível cadastrar. Tente novamente.');
    }
  }

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
        <Ionicons name="person-add" size={64} color="#673ab7" />
        <Text style={styles.titulo}>Criar conta</Text>

        <View style={styles.campo}>
          <Text style={styles.label}>Nome</Text>
          <TextInput
            style={styles.input}
            value={nome}
            onChangeText={setNome}
            placeholder="Seu nome"
            placeholderTextColor="#999"
          />
        </View>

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
          <TextInput
            style={styles.input}
            value={senha}
            onChangeText={setSenha}
            placeholder="Mínimo 4 caracteres"
            placeholderTextColor="#999"
            secureTextEntry
          />
        </View>

        <View style={styles.campo}>
          <Text style={styles.label}>Confirmar senha</Text>
          <TextInput
            style={styles.input}
            value={confirmarSenha}
            onChangeText={setConfirmarSenha}
            placeholder="Repita a senha"
            placeholderTextColor="#999"
            secureTextEntry
          />
        </View>

        <TouchableOpacity style={styles.botao} onPress={cadastrar}>
          <Text style={styles.textoBotao}>Cadastrar</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.botaoSecundario} onPress={() => navigation.goBack()}>
          <Text style={styles.textoBotaoSecundario}>Já tenho conta</Text>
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
    fontSize: 28,
    fontWeight: 'bold',
    color: '#673ab7',
    textAlign: 'center',
    marginTop: 8,
    marginBottom: 24,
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
