import React, { useState, useEffect } from 'react';
import { View, Text, ScrollView, TouchableOpacity, StyleSheet } from 'react-native';
import Ionicons from '@expo/vector-icons/Ionicons';
import * as Speech from 'expo-speech';

const TEXTO_SOBRE =
  'Biblioteca de Jogos é um aplicativo para você organizar seus jogos. ' +
  'Cadastre os jogos que você possui, marque os que está jogando, ' +
  'os que já zerou e os que estão na sua lista de desejos. ' +
  'Desenvolvido como trabalho da disciplina de Desenvolvimento de Dispositivos Móveis.';

export default function Sobre() {
  const [falando, setFalando] = useState(false);

  useEffect(() => {
    return () => {
      Speech.stop();
    };
  }, []);

  function ouvirSobre() {
    if (falando) {
      Speech.stop();
      setFalando(false);
      return;
    }
    Speech.speak(TEXTO_SOBRE, {
      language: 'pt-BR',
      pitch: 1.0,
      rate: 1.0,
      onDone: () => setFalando(false),
      onStopped: () => setFalando(false),
      onError: () => setFalando(false),
    });
    setFalando(true);
  }

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.conteudo}>
      <View style={styles.cabecalho}>
        <Ionicons name="game-controller" size={72} color="#673ab7" />
        <Text style={styles.titulo}>Biblioteca de Jogos</Text>
        <Text style={styles.versao}>Versão 1.0.0</Text>
      </View>

      <View style={styles.cartao}>
        <Text style={styles.texto}>{TEXTO_SOBRE}</Text>
      </View>

      <TouchableOpacity style={styles.botaoSpeech} onPress={ouvirSobre}>
        <Ionicons name={falando ? 'stop-circle' : 'volume-high'} size={22} color="#fff" />
        <Text style={styles.textoBotao}>
          {falando ? 'Parar narração' : 'Ouvir sobre o app'}
        </Text>
      </TouchableOpacity>

    </ScrollView>
  );
}

function Linha({ icone, texto }: { icone: keyof typeof Ionicons.glyphMap; texto: string }) {
  return (
    <View style={styles.linha}>
      <Ionicons name={icone} size={18} color="#673ab7" />
      <Text style={styles.textoLinha}>{texto}</Text>
    </View>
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
  cabecalho: {
    alignItems: 'center',
    paddingVertical: 24,
  },
  titulo: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#333',
    marginTop: 8,
  },
  versao: {
    fontSize: 14,
    color: '#888',
    marginTop: 4,
  },
  cartao: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
    elevation: 2,
  },
  texto: {
    fontSize: 15,
    color: '#444',
    lineHeight: 22,
  },
  tituloSecao: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 8,
  },
  linha: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 6,
  },
  textoLinha: {
    fontSize: 14,
    color: '#555',
    marginLeft: 10,
  },
  botaoSpeech: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#673ab7',
    padding: 14,
    borderRadius: 10,
    marginBottom: 16,
  },
  textoBotao: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
    marginLeft: 8,
  },
});
