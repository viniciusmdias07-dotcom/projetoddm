
import React, { useState, useCallback } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useFocusEffect } from 'expo-router';

export default function Evolucao() {
  const [partidas, setPartidas] = useState<any[]>([]);

  useFocusEffect(
    useCallback(() => {
      carregarDados();
    }, [])
  );

  async function carregarDados() {
    const dados = await AsyncStorage.getItem('partidas');

    if (dados) {
      setPartidas(JSON.parse(dados));
    } else {
      setPartidas([]);
    }
  }

  function calcularMedia(fundamento: string) {
    const avaliadas = partidas.filter(
      partida => partida.avaliacao
    );

    if (avaliadas.length === 0) {
      return 0;
    }

    const total = avaliadas.reduce(
      (soma, partida) =>
        soma + partida.avaliacao[fundamento],
      0
    );

    return total / avaliadas.length;
  }

  function barra(nome: string, fundamento: string) {
    const media = calcularMedia(fundamento);

    return (
      <View style={styles.skill} key={fundamento}>
        <View style={styles.skillHeader}>
          <Text style={styles.skillName}>{nome}</Text>
          <Text style={styles.skillValue}>
            {media.toFixed(1)}/10
          </Text>
        </View>

        <View style={styles.barBackground}>
          <View
            style={[
              styles.barProgress,
              { width: `${media * 10}%` },
            ]}
          />
        </View>
      </View>
    );
  }

  const totalAvaliacoes = partidas.filter(
    partida => partida.avaliacao
  ).length;

  return (
    <View style={styles.container}>
      <ScrollView showsVerticalScrollIndicator={false}>

        <Text style={styles.logo}>
          NEXTLEVEL <Text style={styles.green}>FC.</Text>
        </Text>

        <Text style={styles.title}>Minha evolução</Text>

        <Text style={styles.description}>
          Acompanhe suas avaliações e identifique seus pontos fortes.
        </Text>

        <View style={styles.card}>
          <Text style={styles.cardLabel}>
            PARTIDAS AVALIADAS
          </Text>

          <Text style={styles.numero}>
            {totalAvaliacoes}
          </Text>

          <Text style={styles.cardDescription}>
            Partidas com autoavaliação registrada.
          </Text>
        </View>

        <Text style={styles.sectionTitle}>
          DESEMPENHO POR FUNDAMENTO
        </Text>

        <View style={styles.card}>
          {barra('Passe', 'passe')}
          {barra('Finalização', 'finalizacao')}
          {barra('Domínio de bola', 'dominio')}
          {barra('Marcação', 'marcacao')}
          {barra('Posicionamento', 'posicionamento')}
          {barra('Tomada de decisão', 'decisao')}
        </View>

        {totalAvaliacoes === 0 && (
          <Text style={styles.aviso}>
            Registre e avalie suas partidas para visualizar sua evolução.
          </Text>
        )}

        <Text style={styles.footer}>
          NEXTLEVEL FC © 2026
        </Text>

      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#101713',
    paddingHorizontal: 20,
    paddingTop: 45,
  },

  logo: {
    color: '#FFFFFF',
    fontSize: 22,
    fontWeight: 'bold',
  },

  green: {
    color: '#65F58B',
  },

  title: {
    color: '#FFFFFF',
    fontSize: 30,
    fontWeight: 'bold',
    marginTop: 30,
  },

  description: {
    color: '#A0AAA3',
    marginTop: 8,
    marginBottom: 25,
  },

  card: {
    backgroundColor: '#1B2720',
    padding: 20,
    borderRadius: 12,
    marginBottom: 25,
  },

  cardLabel: {
    color: '#A0AAA3',
    fontSize: 11,
  },

  numero: {
    color: '#65F58B',
    fontSize: 38,
    fontWeight: 'bold',
    marginTop: 8,
  },

  cardDescription: {
    color: '#A0AAA3',
    fontSize: 12,
    marginTop: 5,
  },

  sectionTitle: {
    color: '#65F58B',
    fontWeight: 'bold',
    fontSize: 13,
    marginBottom: 15,
  },

  skill: {
    marginBottom: 23,
  },

  skillHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 9,
  },

  skillName: {
    color: '#FFFFFF',
    fontSize: 13,
  },

  skillValue: {
    color: '#65F58B',
    fontWeight: 'bold',
  },

  barBackground: {
    height: 9,
    backgroundColor: '#303B33',
    borderRadius: 10,
    overflow: 'hidden',
  },

  barProgress: {
    height: 9,
    backgroundColor: '#65F58B',
    borderRadius: 10,
  },

  aviso: {
    color: '#A0AAA3',
    textAlign: 'center',
    fontSize: 12,
    marginBottom: 20,
  },

  footer: {
    color: '#657068',
    textAlign: 'center',
    fontSize: 10,
    marginBottom: 25,
  },
});
