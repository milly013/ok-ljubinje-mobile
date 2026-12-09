import { useCallback, useState } from 'react';
import { Text, View } from 'react-native';
import { useFocusEffect } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { C, Card, Page, styles } from '@/components/ui';
import { getMembers, getPayments, Member, monthName, money, Payment } from '@/lib/db';

export default function ReportsScreen(){
 const db=useSQLiteContext();const [members,setMembers]=useState<Member[]>([]);const [payments,setPayments]=useState<Payment[]>([]);const [rows,setRows]=useState<{month:string;count:number;total:number}[]>([]);
 const refresh=useCallback(async()=>{const [allMembers,allPayments,monthly]=await Promise.all([getMembers(db),getPayments(db),db.getAllAsync<{month:string;count:number;total:number}>('SELECT month, COUNT(*) as count, SUM(amount) as total FROM payments GROUP BY month ORDER BY month DESC LIMIT 12')]);setMembers(allMembers);setPayments(allPayments);setRows(monthly);},[db]);useFocusEffect(useCallback(()=>{refresh();},[refresh]));
 const total=payments.reduce((a,p)=>a+p.amount,0);const active=members.filter(m=>m.active).length;
 return <Page title="Izvještaji" sub="Sažetak za upravu kluba"><Text style={styles.section}>Pregled poslovanja</Text><View style={{flexDirection:'row',gap:10}}><Card style={{flex:1,padding:15}}><Text style={{fontSize:12,color:C.muted}}>UKUPNO NAPLAĆENO</Text><Text style={{fontSize:20,fontWeight:'800',color:C.green,marginTop:8}}>{money(total)}</Text><Text style={{fontSize:12,color:C.muted,marginTop:3}}>od početka evidencije</Text></Card><Card style={{flex:1,padding:15}}><Text style={{fontSize:12,color:C.muted}}>AKTIVNI ČLANOVI</Text><Text style={{fontSize:20,fontWeight:'800',color:C.ink,marginTop:8}}>{active}</Text><Text style={{fontSize:12,color:C.muted,marginTop:3}}>u klupskoj evidenciji</Text></Card></View>
 <Card><Text style={styles.section}>Naplaćeno po mjesecima</Text><View style={styles.divider}/>{rows.length?rows.map((r,i)=><View key={r.month}><View style={[styles.row,{paddingVertical:9}]}><View><Text style={{fontWeight:'700',color:C.ink,textTransform:'capitalize'}}>{monthName(r.month)}</Text><Text style={{fontSize:12,color:C.muted,marginTop:3}}>{r.count} {r.count===1?'uplata':'uplata'}</Text></View><Text style={{fontWeight:'800',color:C.green}}>{money(r.total)}</Text></View>{i<rows.length-1&&<View style={styles.divider}/>}</View>):<Text style={styles.empty}>Izvještaj će se popuniti nakon prvih uplata.</Text>}</Card>
 <Card><Text style={styles.section}>Aktivnost članova</Text><View style={styles.divider}/><View style={[styles.row,{paddingVertical:6}]}><Text style={{color:C.muted}}>Broj evidentiranih članova</Text><Text style={{fontWeight:'700',color:C.ink}}>{members.length}</Text></View><View style={[styles.row,{paddingVertical:6}]}><Text style={{color:C.muted}}>Broj uplata</Text><Text style={{fontWeight:'700',color:C.ink}}>{payments.length}</Text></View><View style={[styles.row,{paddingVertical:6}]}><Text style={{color:C.muted}}>Prosječna uplata</Text><Text style={{fontWeight:'700',color:C.ink}}>{payments.length?money(total/payments.length):money(0)}</Text></View></Card>
 </Page>;
}
