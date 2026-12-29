import { HomeMatches } from '@/components/home-matches';
import { router, type Href } from 'expo-router';
import { Image, Pressable, Text, View } from 'react-native';
import { ClubContentList } from '@/components/club-content-list';
import { Button, C, Card, Page, styles } from '@/components/ui';
import { useClubFeed } from '@/hooks/use-club-feed';
import { Timestamp } from 'firebase/firestore';
const newsTime = (value: unknown) => value instanceof Timestamp ? value.toMillis() : 0;

const sections = [
  { title: 'Timovi', path: '/teams', icon: '🏐', sub: 'Muške i ženske ekipe' },
  { title: 'Takmičenja', path: '/competitions', icon: '🏆', sub: 'Seniori i seniorke' },
  { title: 'Novosti', path: '/news', icon: '📰', sub: 'Vijesti iz kluba' },
  { title: 'Klub i galerija', path: '/club', icon: '📷', sub: 'O klubu i fotografije' },
] as const;

export default function HomeScreen() {
  const news = useClubFeed('news', [['published', true]]);
  const latestNews = [...news.items].sort((a, b) => newsTime(b.createdAt) - newsTime(a.createdAt)).slice(0, 3);
  return <Page title="OK Ljubinje Bankom" sub="Zvanične informacije kluba">
    <Card style={{ backgroundColor: C.pale, borderColor: C.line, padding: 20 }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 16 }}>
        <View style={{ flex: 1 }}>
          <Text style={{ color: C.onDark, fontSize: 11, fontWeight: '900', letterSpacing: 2 }}>ODBOJKAŠKI KLUB</Text>
          <Text style={{ color: 'white', fontSize: 28, fontWeight: '900', marginTop: 8 }}>LJUBINJE</Text>
        </View>
        <Image source={require('../../assets/images/headerLogo.png')} style={{ width: 80, height: 80 }} resizeMode="contain" accessibilityLabel="Logo Odbojkaškog kluba Ljubinje" />
      </View>

      <Text style={{ color: C.muted, fontSize: 14, lineHeight: 21, marginTop: 7 }}>Tim. Takmičenje. Zajedništvo.</Text>
      <View style={{ marginTop: 16 }}><Button title="O klubu" quiet onPress={() => router.push('/club')} /></View>
    </Card>
    <HomeMatches />
        <ClubContentList title="Novosti" feed={{ ...news, items: latestNews }} kind="news" onItemPress={(item) => router.push({ pathname: '/news/[id]', params: { id: item.id } })} />
    <View style={{ gap: 10 }}>{sections.map((section) => <Pressable key={section.path} onPress={() => router.push(section.path as Href)} style={({ pressed }) => [styles.card, styles.row, { padding: 16, opacity: pressed ? 0.8 : 1 }]}>
      <Text style={{ fontSize: 26 }}>{section.icon}</Text><View style={{ flex: 1 }}><Text style={styles.section}>{section.title}</Text><Text style={{ color: C.muted, fontSize: 12, marginTop: 3 }}>{section.sub}</Text></View><Text style={{ color: C.onDark, fontSize: 20 }}>›</Text>
    </Pressable>)}</View>
  </Page>;
}
