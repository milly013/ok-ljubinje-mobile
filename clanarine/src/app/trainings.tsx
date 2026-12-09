import { useCallback, useEffect, useState } from 'react';
import { Alert, Modal, Pressable, Text, TextInput, View } from 'react-native';
import { useFocusEffect } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { Button, C, Card, Label, Page, styles } from '@/components/ui';
import { Attendance, getAttendance, getTrainings, todayKey, Training } from '@/lib/db';

const teams = ['Seniori', 'Seniorke'] as const;
type Team = (typeof teams)[number];
const formatDate = (value: string) => {
  const [date, time = ''] = value.split('T');
  const [year, month, day] = date.split('-');
  return `${day}.${month}.${year}${time ? ` · ${time}` : ''}`;
};

export default function TrainingsScreen() {
  const db = useSQLiteContext();
  const [trainings, setTrainings] = useState<Training[]>([]);
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const [players, setPlayers] = useState<Attendance[]>([]);
  const [open, setOpen] = useState(false);
  const [team, setTeam] = useState<Team>('Seniori');
  const [date, setDate] = useState(todayKey());
  const [time, setTime] = useState('18:00');
  const [note, setNote] = useState('');

  const refreshTrainings = useCallback(async () => {
    const rows = await getTrainings(db);
    setTrainings(rows);
    setSelectedId(current => rows.some(row => row.id === current) ? current : rows[0]?.id ?? null);
  }, [db]);

  useFocusEffect(useCallback(() => { void refreshTrainings(); }, [refreshTrainings]));
  useEffect(() => {
    if (selectedId === null) return;
    let live = true;
    void getAttendance(db, selectedId).then(rows => { if (live) setPlayers(rows); });
    return () => { live = false; };
  }, [db, selectedId, trainings]);

  const selected = trainings.find(row => row.id === selectedId);
  const createTraining = async () => {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || !/^\d{2}:\d{2}$/.test(time)) {
      Alert.alert('Provjerite termin', 'Datum unesite kao GGGG-MM-DD, a vrijeme kao HH:MM.');
      return;
    }
    const result = await db.runAsync('INSERT INTO trainings (category, startsAt, note) VALUES (?, ?, ?)', team, `${date}T${time}`, note.trim());
    setSelectedId(result.lastInsertRowId);
    setOpen(false);
    setNote('');
    await refreshTrainings();
  };

  const mark = async (memberId: number, status: 'present' | 'absent') => {
    if (selectedId === null) return;
    await db.runAsync(`INSERT INTO attendance (trainingId, memberId, status) VALUES (?, ?, ?)
      ON CONFLICT(trainingId, memberId) DO UPDATE SET status=excluded.status`, selectedId, memberId, status);
    setPlayers(await getAttendance(db, selectedId));
    await refreshTrainings();
  };

  return <Page title="Treninzi" sub="Prisustvo seniora i seniorki" action={<Pressable onPress={() => { setDate(todayKey()); setTeam('Seniori'); setOpen(true); }} style={{ backgroundColor: C.green, borderRadius: 12, paddingHorizontal: 14, paddingVertical: 10 }}><Text style={{ color: 'white', fontWeight: '800' }}>＋ Novi</Text></Pressable>}>
    {trainings.length === 0 ? <Card><Text style={styles.empty}>Još nema evidentiranih treninga. Dodajte termin da biste počeli bilježiti prisustvo.</Text></Card> : <>
      <Text style={styles.section}>Evidentirani termini</Text>
      {trainings.map(training => {
        const active = training.id === selectedId;
        return <Pressable key={training.id} onPress={() => setSelectedId(training.id)}><Card style={{ padding: 14, borderColor: active ? C.green : C.line, borderWidth: active ? 2 : 1 }}><View style={styles.row}><View style={{ flex: 1 }}><Text style={{ fontWeight: '800', color: C.ink, textTransform: 'capitalize' }}>{training.category} · {formatDate(training.startsAt)}</Text>{training.note ? <Text style={{ color: C.muted, fontSize: 12, marginTop: 4 }}>{training.note}</Text> : null}</View><View style={styles.chip}><Text style={styles.chipText}>{training.attended ?? 0} prisutno</Text></View></View></Card></Pressable>;
      })}
      {selected ? <>
        <View style={styles.row}><Text style={styles.section}>Prisustvo</Text><Text style={{ color: C.muted }}>{players.filter(player => player.status).length}/{players.length} označeno</Text></View>
        {players.length === 0 ? <Card><Text style={styles.empty}>Nema aktivnih članova u kategoriji {selected.category}. Dodajte članove u evidenciju i označite ih kategorijom {selected.category}.</Text></Card> : players.map(player => <Card key={player.memberId} style={{ padding: 14 }}><View style={styles.row}><View style={{ flex: 1 }}><Text style={{ fontWeight: '700', color: C.ink }}>{player.firstName} {player.lastName}</Text><Text style={{ fontSize: 12, color: C.muted, marginTop: 3 }}>Godište {player.year}</Text></View><View style={{ flexDirection: 'row', gap: 7 }}><Pressable onPress={() => void mark(player.memberId, 'present')} style={{ backgroundColor: player.status === 'present' ? C.green : C.pale, paddingHorizontal: 10, paddingVertical: 9, borderRadius: 10 }}><Text style={{ color: player.status === 'present' ? 'white' : C.green, fontSize: 12, fontWeight: '800' }}>Prisutan</Text></Pressable><Pressable onPress={() => void mark(player.memberId, 'absent')} style={{ backgroundColor: player.status === 'absent' ? C.red : '#F8EEEE', paddingHorizontal: 10, paddingVertical: 9, borderRadius: 10 }}><Text style={{ color: player.status === 'absent' ? 'white' : C.red, fontSize: 12, fontWeight: '800' }}>Odsutan</Text></Pressable></View></View></Card>)}
      </> : null}
    </>}

    <Modal visible={open} transparent animationType="slide" onRequestClose={() => setOpen(false)}><View style={styles.modal}><View style={styles.modalCard}><Text style={[styles.section, { fontSize: 20, marginBottom: 18 }]}>Novi trening</Text><Label>Tim</Label><View style={{ flexDirection: 'row', gap: 8, marginBottom: 16 }}>{teams.map(value => <Pressable key={value} onPress={() => setTeam(value)} style={[styles.chip, { backgroundColor: team === value ? C.green : C.pale }]}><Text style={[styles.chipText, { color: team === value ? 'white' : C.green }]}>{value}</Text></Pressable>)}</View><Label>Datum (GGGG-MM-DD)</Label><TextInput value={date} onChangeText={setDate} placeholder="2026-12-09" style={styles.input}/><Label>Vrijeme (HH:MM)</Label><TextInput value={time} onChangeText={setTime} placeholder="18:00" keyboardType="numbers-and-punctuation" style={styles.input}/><Label>Napomena (opciono)</Label><TextInput value={note} onChangeText={setNote} placeholder="npr. Pripremni trening" style={styles.input}/><Button title="Sačuvaj trening" onPress={() => void createTraining()}/><Pressable onPress={() => setOpen(false)} style={{ padding: 14, alignItems: 'center' }}><Text style={{ color: C.muted, fontWeight: '700' }}>Otkaži</Text></Pressable></View></View></Modal>
  </Page>;
}
