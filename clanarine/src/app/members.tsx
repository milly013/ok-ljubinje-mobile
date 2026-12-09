import { useCallback, useState } from 'react';
import { Alert, Modal, Pressable, Text, TextInput, View } from 'react-native';
import { useFocusEffect } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { Button, C, Card, Label, Page, styles } from '@/components/ui';
import { getMembers, Member } from '@/lib/db';

const categories=['Mini','Pioniri','Kadeti','Juniori','Seniori','Seniorke'];
export default function MembersScreen(){
 const db=useSQLiteContext(); const [members,setMembers]=useState<Member[]>([]); const [open,setOpen]=useState(false); const [first,setFirst]=useState('');const [last,setLast]=useState('');const [year,setYear]=useState('');const [category,setCategory]=useState(categories[0]);const [query,setQuery]=useState('');
 const refresh=useCallback(async()=>setMembers(await getMembers(db)),[db]);useFocusEffect(useCallback(()=>{refresh();},[refresh]));
 const save=async()=>{if(!first.trim()||!last.trim()||!/^\d{4}$/.test(year)){Alert.alert('Nedostaju podaci','Unesite ime, prezime i godište (4 cifre).');return;}await db.runAsync('INSERT INTO members (firstName,lastName,year,category) VALUES (?,?,?,?)',first.trim(),last.trim(),Number(year),category);setFirst('');setLast('');setYear('');setOpen(false);refresh();};
 const visible=members.filter(m=>`${m.firstName} ${m.lastName} ${m.category}`.toLocaleLowerCase().includes(query.toLocaleLowerCase()));
 return <Page title="Članovi" sub={`${members.filter(m=>m.active).length} aktivnih članova`} action={<Pressable onPress={()=>setOpen(true)} style={{backgroundColor:C.green,borderRadius:12,paddingHorizontal:14,paddingVertical:10}}><Text style={{color:'white',fontWeight:'800'}}>＋ Dodaj</Text></Pressable>}>
 <TextInput value={query} onChangeText={setQuery} placeholder="Pretraži članove" placeholderTextColor={C.muted} style={styles.input}/>
 {visible.length===0?<Card><Text style={styles.empty}>{members.length?'Nema rezultata pretrage.':'Još nema članova. Dodajte igrača u evidenciju.'}</Text></Card>:visible.map(m=><Card key={m.id} style={{padding:15}}><View style={styles.row}><View style={{flex:1}}><Text style={{fontSize:16,fontWeight:'800',color:C.ink}}>{m.firstName} {m.lastName}</Text><Text style={{fontSize:13,color:C.muted,marginTop:4}}>Godište {m.year} · {m.category}</Text></View><View style={styles.chip}><Text style={styles.chipText}>{m.active?'Aktivan':'Neaktivan'}</Text></View></View></Card>)}
 <Modal visible={open} transparent animationType="slide" onRequestClose={()=>setOpen(false)}><View style={styles.modal}><View style={styles.modalCard}><Text style={[styles.section,{fontSize:20,marginBottom:18}]}>Novi član</Text><Label>Ime</Label><TextInput value={first} onChangeText={setFirst} placeholder="Ime" style={styles.input}/><Label>Prezime</Label><TextInput value={last} onChangeText={setLast} placeholder="Prezime" style={styles.input}/><Label>Godište</Label><TextInput value={year} onChangeText={setYear} placeholder="npr. 2012" keyboardType="number-pad" maxLength={4} style={styles.input}/><Label>Kategorija</Label><View style={{flexDirection:'row',flexWrap:'wrap',gap:8,marginBottom:18}}>{categories.map(c=><Pressable key={c} onPress={()=>setCategory(c)} style={[styles.chip,{backgroundColor:category===c?C.green:C.pale}]}><Text style={[styles.chipText,{color:category===c?'white':C.green}]}>{c}</Text></Pressable>)}</View><Button title="Sačuvaj člana" onPress={save}/><Pressable onPress={()=>setOpen(false)} style={{padding:14,alignItems:'center'}}><Text style={{color:C.muted,fontWeight:'700'}}>Otkaži</Text></Pressable></View></View></Modal>
 </Page>
}
