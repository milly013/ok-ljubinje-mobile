import { useRouter } from 'expo-router';
import { Timestamp } from 'firebase/firestore';
import { Image, Pressable, StyleSheet, Text, View } from 'react-native';
import { C, Card, Page } from '@/components/ui';
import { useClubFeed } from '@/hooks/use-club-feed';
import type { ClubDocument } from '@/lib/firebase';

const dateOf = (value: unknown) => value instanceof Timestamp ? value.toDate() : null;
const formatDate = (d: Date | null) => d ? `${String(d.getDate()).padStart(2, '0')}.${String(d.getMonth() + 1).padStart(2, '0')}.${d.getFullYear()}.` : '';
const field = (item: ClubDocument, key: string) => typeof item[key] === 'string' ? item[key] as string : '';
export default function NewsScreen() {
  const router = useRouter();
  const news = useClubFeed('news', [['published', true]]);
  const items = [...news.items].sort((a, b) => (dateOf(b.createdAt)?.getTime() ?? 0) - (dateOf(a.createdAt)?.getTime() ?? 0));
  return (
    <Page title="Novosti" sub="Aktuelne vijesti i objave kluba">
      <Card>
        <Text style={s.heading}>OBJAVLJENE NOVOSTI</Text>
        {news.loading ? <Text style={s.meta}>Učitavanje novosti...</Text> : news.error ? <Text style={s.meta}>{news.error}</Text> : items.length === 0 ? <Text style={s.meta}>Nema objavljenih novosti.</Text> : items.map((item) => (
          <Pressable key={item.id} accessibilityRole="button" onPress={() => router.push({ pathname: '/news/[id]', params: { id: item.id } })} style={s.row}>
            {field(item, 'imageUrl') ? <Image source={{ uri: field(item, 'imageUrl') }} style={s.thumb} /> : null}
            <View style={s.info}>
            <Text style={s.meta}>{formatDate(dateOf(item.createdAt))}</Text>
            <Text style={s.title}>{field(item, 'title') || 'Novost'}</Text>
            <Text numberOfLines={2} style={s.meta}>{field(item, 'content')}</Text>
            <Text style={s.link}>Čitaj više →</Text>
            </View>
            </Pressable>

        ))}
        </Card>
        </Page>

      );
}
const s = StyleSheet.create({
  heading: { color: C.ink, fontWeight: '900', fontSize: 14, letterSpacing: 1, marginBottom: 12 },
  row: { flexDirection: 'row', gap: 12, paddingVertical: 14, borderTopWidth: 1, borderColor: C.line },
  thumb: { width: 82, height: 82, borderRadius: 8 },
  info: { flex: 1, minWidth: 0, gap: 5 },
  title: { color: C.ink, fontWeight: '800', fontSize: 16 },
  meta: { color: C.muted, fontSize: 13, lineHeight: 19 },
  link: { color: C.red, fontWeight: '800', fontSize: 13 },

});