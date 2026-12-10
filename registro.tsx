import React, { useState } from 'react';
import { ScrollView, Text, TextInput, Pressable, Alert, StyleSheet } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { router } from 'expo-router';

const perguntas = [
  ['gols', 'Quantos gols marcou?'], ['assistencias', 'Quantas assistências deu?'],
  ['minutos', 'Quantos minutos jogou?'], ['chutes', 'Quantos chutes deu?'],
  ['alvo', 'Quantos chutes foram no alvo (incluindo gols)?'],
  ['passes', 'Quantos passes tentou?'], ['passesCertos', 'Quantos passes acertou?'],
  ['dribles', 'Quantos dribles tentou?'], ['driblesCertos', 'Quantos dribles completou?'],
  ['desarmes', 'Quantos desarmes tentou?'], ['desarmesCertos', 'Quantos desarmes conseguiu?'],
  ['chances', 'Quantas chances criou para colegas finalizarem (incluindo assistências)?'],
];

export default function Registro() {
  const [dados, setDados] = useState<Record<string, string>>({});
  const [salvando, setSalvando] = useState(false);
  const campo = (chave: string, texto: string, numero = false) => (
    <React.Fragment key={chave}>
      <Text style={s.texto}>{texto}</Text>
      <TextInput style={s.input} value={dados[chave] || ''} keyboardType={numero ? 'numeric' : 'default'} onChangeText={v => setDados(d => ({ ...d, [chave]: v }))} placeholder={numero ? '0' : texto} placeholderTextColor="#829087" />
    </React.Fragment>
  );
  async function salvar() {
    if (salvando) return;
    if (!['adversario','data','posicao'].every(k => dados[k]?.trim()) || !perguntas.every(([k]) => /^\d+$/.test(dados[k] || '') && Number.isSafeInteger(Number(dados[k])))) {
      Alert.alert('Preencha todos os campos', 'Use zero quando não realizou uma ação.'); return;
    }
    const n = (k: string) => Number(dados[k]);
    if (n('minutos') <= 0 || n('gols') > n('alvo') || n('alvo') > n('chutes') || n('passesCertos') > n('passes') || n('driblesCertos') > n('dribles') || n('desarmesCertos') > n('desarmes') || n('assistencias') > n('chances')) {
      Alert.alert('Confira os números', 'Os acertos não podem superar as tentativas e os minutos devem ser positivos.'); return;
    }
    const nota = (v: number) => Math.round(Math.min(10, v) * 10) / 10;
    const taxa = (a: string, b: string) => n(b) ? nota(3 + 7 * n(a) / n(b)) : null;
    const avaliacao = {
      finalizacao: n('chutes') ? nota(3 + 3 * n('alvo') / n('chutes') + 4 * Math.min(1, n('gols') / n('chutes') / 0.3) + n('gols') * 0.5) : null,
      passe: taxa('passesCertos','passes'), dominio: taxa('driblesCertos','dribles'), marcacao: taxa('desarmesCertos','desarmes'),
      criacao: n('chances') ? nota(3 + 5 * Math.min(1, n('chances') / n('minutos') * 90 / 4) + 2 * n('assistencias')) : null,
    };
    if (Object.values(avaliacao).every(v => v === null)) { Alert.alert('Sem ações registradas', 'Informe pelo menos uma tentativa para calcular a nota.'); return; }
    const estatisticas = Object.fromEntries(perguntas.map(([k]) => [k,n(k)]));
    setSalvando(true);
    try {
      const lista = JSON.parse(await AsyncStorage.getItem('partidas') || '[]');
      await AsyncStorage.setItem('partidas', JSON.stringify([...lista, { id: Date.now().toString(), adversario: dados.adversario.trim(), data: dados.data.trim(), posicao: dados.posicao.trim(), gols: n('gols'), assistencias: n('assistencias'), minutos: n('minutos'), estatisticas, avaliacao, pontosFortes: dados.pontosFortes || '', melhorar: dados.melhorar || '' }]));
      router.replace('/');
    } catch { Alert.alert('Erro', 'Não foi possível salvar. Tente novamente.'); } finally { setSalvando(false); }
  }
  return <ScrollView style={s.tela} contentContainerStyle={{paddingBottom: 50}} keyboardShouldPersistTaps="handled">
    <Text style={s.link} onPress={() => router.replace('/')}>← INÍCIO</Text>
    <Text style={s.titulo}>Registrar partida</Text>
    {campo('adversario','Adversário')}{campo('data','Data (DD/MM/AAAA)')}{campo('posicao','Posição')}
    <Text style={s.titulo}>Seu desempenho</Text>
    {perguntas.map(([k,t]) => campo(k,t,true))}
    {campo('pontosFortes','Pontos fortes (opcional)')}{campo('melhorar','O que melhorar? (opcional)')}
    <Pressable style={s.botao} disabled={salvando} onPress={salvar}><Text style={s.botaoTexto}>{salvando ? 'SALVANDO...' : 'CALCULAR NOTAS E SALVAR'}</Text></Pressable>
  </ScrollView>;
}
const s = StyleSheet.create({tela:{flex:1,backgroundColor:'#101713',padding:20,paddingTop:45},titulo:{color:'white',fontSize:26,fontWeight:'bold',marginVertical:20},texto:{color:'white',marginBottom:6},input:{backgroundColor:'#1B2720',color:'white',padding:14,borderRadius:8,marginBottom:15},link:{color:'#65F58B',fontWeight:'bold'},botao:{backgroundColor:'#65F58B',padding:16,borderRadius:10,marginTop:15},botaoTexto:{color:'#101713',fontWeight:'bold',textAlign:'center'}});
