import React, { useState, useCallback } from 'react';
import { ScrollView, View, Text, Pressable, StyleSheet, Alert } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { router, useFocusEffect } from 'expo-router';
const fundamentos = [['finalizacao','Finalização'],['passe','Passe'],['dominio','Drible'],['marcacao','Marcação'],['criacao','Criação']];
type Partida = { id:string; adversario:string; data:string; posicao:string; gols:number; assistencias:number; minutos:number; avaliacao?: Record<string, number | null> | null; pontosFortes?:string; melhorar?:string };
function media(notas: (number | null | undefined)[]) {
  const validas = notas.filter((n): n is number => typeof n === 'number' && Number.isFinite(n));
  return validas.length ? validas.reduce((a,b)=>a+b,0)/validas.length : null;
}
const mostrar = (n: number | null | undefined) => typeof n === 'number' && Number.isFinite(n) ? n.toFixed(1) : '—';
function notaPartida(p: Partida) {
  const base = media(fundamentos.map(([k]) => p.avaliacao?.[k]));
  if (base === null) return null;
  const gols = p.gols || 0;
  const assistencias = p.assistencias || 0;
  const minimo = gols >= 4 ? 9.5 : gols === 3 ? (assistencias ? 9.5 : 9) : gols === 2 ? (assistencias ? 9 : 8.5) : gols === 1 ? (assistencias ? 8 : 7) : assistencias ? Math.min(9.5, 6.5 + (assistencias - 1) * 0.75) : 0;
  return Math.round(Math.min(10, Math.max(minimo, base + gols * 0.6 + assistencias * 0.4)) * 10) / 10;
}
export default function Historico(){
  const [partidas,setPartidas] = useState<Partida[]>([]);
  useFocusEffect(useCallback(()=>{ let ativo = true; AsyncStorage.getItem('partidas').then(d=>{if(ativo) setPartidas(JSON.parse(d || '[]'));}).catch(()=>Alert.alert('Erro ao carregar partidas')); return ()=>{ativo=false;}; },[]));
  const [idExcluir,setIdExcluir]=useState<string|null>(null);
  async function excluir(id:string){try{const lista:Partida[]=JSON.parse(await AsyncStorage.getItem('partidas') || '[]');const nova=lista.filter(p=>p.id!==id);await AsyncStorage.setItem('partidas',JSON.stringify(nova));setPartidas(nova);setIdExcluir(null);}catch{Alert.alert('Erro ao excluir');}}
  return <ScrollView style={s.tela} contentContainerStyle={{paddingBottom:50}}>
    <Text style={s.verde} onPress={()=>router.replace('/')}>← INÍCIO</Text><Text style={s.titulo}>Meu histórico</Text>
    {!partidas.length && <Text style={s.texto}>Nenhuma partida registrada.</Text>}
    {[...partidas].reverse().map(p=><View key={p.id} style={s.card}>
      <Text style={s.verde}>{p.adversario} · {p.data}</Text><Text style={s.texto}>{p.posicao} · {p.minutos} minutos</Text><Text style={s.texto}>Gols: {p.gols} | Assistências: {p.assistencias}</Text>
      <Text style={s.texto}>NOTA MÉDIA</Text><Text style={s.nota}>{mostrar(notaPartida(p))}</Text>
      {notaPartida(p)===null ? <Text style={s.texto}>Registro antigo sem estatísticas suficientes.</Text> : fundamentos.map(([k,nome])=><View key={k} style={s.linha}><Text style={s.texto}>{nome}</Text><Text style={s.verde}>{mostrar(p.avaliacao?.[k])}</Text></View>)}
      {!!p.pontosFortes && <Text style={s.texto}>Pontos fortes: {p.pontosFortes}</Text>}{!!p.melhorar && <Text style={s.texto}>Melhorar: {p.melhorar}</Text>}
      {idExcluir===p.id ? <View><Text style={s.texto}>Deseja excluir esta partida?</Text><Pressable onPress={()=>excluir(p.id)}><Text style={s.excluir}>SIM, EXCLUIR</Text></Pressable><Pressable onPress={()=>setIdExcluir(null)}><Text style={s.verde}>CANCELAR</Text></Pressable></View> : <Pressable onPress={()=>setIdExcluir(p.id)}><Text style={s.excluir}>EXCLUIR PARTIDA</Text></Pressable>}
    </View>)}
    <Pressable style={s.botao} onPress={()=>router.push('/registro' as any)}><Text style={s.botaoTexto}>+ NOVA PARTIDA</Text></Pressable>
  </ScrollView>;
}

const s=StyleSheet.create({tela:{flex:1,backgroundColor:'#101713',padding:20,paddingTop:45},titulo:{color:'white',fontSize:28,fontWeight:'bold',marginVertical:20},texto:{color:'white',marginVertical:5},verde:{color:'#65F58B',fontWeight:'bold'},nota:{color:'#65F58B',fontSize:36,fontWeight:'bold'},card:{backgroundColor:'#1B2720',padding:18,borderRadius:12,marginBottom:15},botao:{backgroundColor:'#65F58B',padding:15,borderRadius:10,marginVertical:8},botaoTexto:{color:'#101713',fontWeight:'bold',textAlign:'center'},linha:{flexDirection:'row',justifyContent:'space-between',marginVertical:7},excluir:{color:'#ff8585',fontWeight:'bold',marginTop:15}});
