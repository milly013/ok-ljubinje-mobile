import { router } from 'expo-router';
import { Pressable, Text, View } from 'react-native';
import { ClubContentList } from '@/components/club-content-list';
import { Button, C, Card, Page, styles } from '@/components/ui';
import { useClubFeed } from '@/hooks/use-club-feed';

const sections = [
  { title: 'Timovi', path: '/teams', icon: '🏐', sub: 'Muške i ženske ekipe' },
  { title: 'Takmičenja', path: '/competitions', icon: '🏆', sub: 'Seniori i seniorke' },
  { title: 'Novosti', path: '/news', icon: '📰', sub: 'Vijesti iz kluba' },
  { title: 'Klub i galerija', path: '/club', icon: '📷', sub: 'O klubu i fotografije' },
] as const;

export default function HomeScreen() {
  const news = useClubFeed('news', [['published', true]]);
  const matches = useClubFeed('matches');
  const teams = useClubFeed('tams');
  const standings = useClubFeed('standings');
  return <Page title="OK Ljubinje Bankom" sub="Zvanične informacije kluba">
    <Card style={{ backgroundColor: '#15171B', borderColor: C.line, padding: 20 }}>
      <Text style={{ color: C.green, fontSize: 11, fontWeight: '900', letterSpacing: 2 }}>ODBOJKAŠKI KLUB</Text>
      <Text style={{ color: 'white', fontSize: 28, fontWeight: '900', marginTop: 8 }}>LJUBINJE</Text>
      <Text style={{ color: C.muted, fontSize: 14, lineHeight: 21, marginTop: 7 }}>Tim. Takmičenje. Zajedništvo.</Text>
      <View style={{ marginTop: 16 }}><Button title="O klubu" quiet onPress={() => router.push('/club')} /></View>
    </Card>
    <ClubContentList title="Utakmice" feed={{ ...matches, items: matches.items.slice(0, 3) }} kind="match" />
    <ClubContentList title="Tim" feed={{ ...teams, items: teams.items.slice(0, 4) }} kind="team" />
    <ClubContentList title="Novosti" feed={{ ...news, items: news.items.slice(0, 3) }} kind="news" />
    <ClubContentList title="Tabela · Liga seniori" feed={{ ...standings, items: standings.items.slice(0, 5) }} kind="standing" />
    <View style={{ gap: 10 }}>{sections.map((section) => <Pressable key={section.path} onPress={() => router.push(section.path)} style={({ pressed }) => [styles.card, styles.row, { padding: 16, opacity: pressed ? 0.8 : 1 }]}>
      <Text style={{ fontSize: 26 }}>{section.icon}</Text><View style={{ flex: 1 }}><Text style={styles.section}>{section.title}</Text><Text style={{ color: C.muted, fontSize: 12, marginTop: 3 }}>{section.sub}</Text></View><Text style={{ color: C.green, fontSize: 20 }}>›</Text>
    </Pressable>)}</View>
  </Page>;
}
