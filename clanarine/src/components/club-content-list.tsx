import { useState } from 'react';
import { Image, Linking, Modal, Pressable, ScrollView, Text, View, useWindowDimensions } from 'react-native';
import { C, Card, styles } from '@/components/ui';
import type { ClubFeed } from '@/hooks/use-club-feed';
import type { ClubDocument } from '@/lib/firebase';

function value(item: ClubDocument, keys: string[], fallback = '') {
  for (const key of keys) {
    const v = item[key];
    if ((typeof v === 'string' || typeof v === 'number') && String(v).trim()) return String(v);
  }
  return fallback;
}

function matchTime(item: ClubDocument) {
  const start = item.start;
  const date = start instanceof Date ? start : start && typeof start === 'object' && 'toDate' in start && typeof start.toDate === 'function' ? start.toDate() : typeof start === 'string' || typeof start === 'number' ? new Date(start) : null;
  if (!date || Number.isNaN(date.getTime())) return 'Termin nije objavljen';
  return `${date.toLocaleDateString('bs-BA', { day: '2-digit', month: 'short', year: 'numeric' })} · ${date.toLocaleTimeString('bs-BA', { hour: '2-digit', minute: '2-digit' })}`;
}

function sortedMatches(items: ClubDocument[]) {
  return [...items].sort((a, b) => {
    const upcomingA = a.status === 'upcoming';
    const upcomingB = b.status === 'upcoming';
    if (upcomingA !== upcomingB) return upcomingA ? -1 : 1;
    const getTime = (item: ClubDocument) => {
      const start = item.start;
      if (start instanceof Date) return start.getTime();
      if (start && typeof start === 'object' && 'toDate' in start && typeof start.toDate === 'function') return start.toDate().getTime();
      return typeof start === 'string' || typeof start === 'number' ? new Date(start).getTime() : 0;
    };
    return upcomingA ? getTime(a) - getTime(b) : getTime(b) - getTime(a);
  });
}

function MatchCard({ item }: { item: ClubDocument }) {
  const isUpcoming = item.status === 'upcoming';
  const isHome = item.home === true;
  const opponent = value(item, ['opponentName'], 'Protivnik');
  const left = isHome ? 'OK Ljubinje' : opponent;
  const right = isHome ? opponent : 'OK Ljubinje';
  const score = item.homeScore != null && item.awayScore != null ? `${item.homeScore} : ${item.awayScore}` : 'VS';
  return <View style={s.match}>
    <View style={s.matchTop}><Text style={s.competition}>{value(item, ['competition'], 'Takmičenje').toLocaleUpperCase('bs-BA')}</Text><View style={[s.status, isUpcoming ? s.upcoming : s.finished]}><Text style={[s.statusText, isUpcoming ? { color: C.green } : { color: C.muted }]}>{isUpcoming ? 'PREDSTOJI' : 'ODIGRANO'}</Text></View></View>
    <View style={s.teams}><Text numberOfLines={2} style={[s.teamName, isHome && s.ourTeam]}>{left}</Text><Text style={s.score}>{score}</Text><Text numberOfLines={2} style={[s.teamName, !isHome && s.ourTeam]}>{right}</Text></View>
    <View style={s.matchBottom}><Text style={s.matchMeta}>{matchTime(item)}</Text>{value(item, ['location']) ? <Text numberOfLines={1} style={s.matchMeta}>{value(item, ['location'])}</Text> : null}</View>
  </View>;
}

function GalleryTile({ item, kind, onPress }: { item: ClubDocument; kind: 'team' | 'album'; onPress?: () => void }) {
  const isPlayer = kind === 'team' && ('surname' in item || 'position' in item);
  const name = isPlayer ? `${value(item, ['name'], 'Igrač')} ${value(item, ['surname'])}`.trim() : value(item, ['name', 'title'], kind === 'album' ? 'Foto album' : 'Ekipa');
  const imageUrl = value(item, ['imageUrl', 'coverImageUrl', 'photoUrl']);
  const meta = isPlayer ? value(item, ['position'], '') : value(item, ['description', 'gender'], '');
  const shirt = value(item, ['dressnumber'], '');
  const initials = name.split(/\s+/).slice(0, 2).map((part) => part[0]?.toLocaleUpperCase('bs-BA')).join('');
  const link = value(item, ['url', 'link']);
  return <Pressable onPress={onPress ?? (() => { if (link.startsWith('http')) void Linking.openURL(link); })} style={s.tile}>
    <View style={s.photoFrame}>
      {imageUrl ? <Image source={{ uri: imageUrl }} resizeMode="cover" style={s.photo} /> : <View style={[s.photo, s.photoPlaceholder]}><Text style={s.initials}>{initials || 'OK'}</Text></View>}
      <View pointerEvents="none" style={s.leftCut} /><View pointerEvents="none" style={s.rightCut} />
    </View>
    <View style={s.tileInfo}><Text numberOfLines={2} style={[s.tileTitle, !isPlayer && s.uppercase]}>{name}</Text>{meta ? <Text numberOfLines={1} style={s.tileMeta}>{meta}</Text> : null}{shirt ? <Text style={s.tileMeta}>#{shirt}</Text> : null}</View>
  </Pressable>;
}

function FullScreenGallery({ items, initialIndex, onClose }: { items: ClubDocument[]; initialIndex: number; onClose: () => void }) {
  const { width, height } = useWindowDimensions();
  const [currentIndex, setCurrentIndex] = useState(initialIndex);
  return <Modal visible animationType="fade" presentationStyle="fullScreen" onRequestClose={onClose}>
    <View style={s.viewer}>
      <ScrollView
        horizontal
        pagingEnabled
        bounces={false}
        showsHorizontalScrollIndicator={false}
        contentOffset={{ x: width * initialIndex, y: 0 }}
        onMomentumScrollEnd={(event) => setCurrentIndex(Math.round(event.nativeEvent.contentOffset.x / width))}
      >
        {items.map((item) => <View key={item.id} style={{ width, height, alignItems: 'center', justifyContent: 'center' }}>
          <Image source={{ uri: value(item, ['imageUrl', 'coverImageUrl', 'photoUrl']) }} resizeMode="contain" style={{ width, height }} accessibilityLabel={value(item, ['title', 'name'], 'Fotografija kluba')} />
        </View>)}
      </ScrollView>
      <View style={s.viewerTop}>
        <View style={{ flex: 1 }}><Text style={s.viewerTitle} numberOfLines={1}>{value(items[currentIndex] ?? items[initialIndex], ['title', 'name'], 'GALERIJA').toLocaleUpperCase('bs-BA')}</Text><Text style={s.viewerSub}>OK LJUBINJE · FOTO GALERIJA</Text></View>
        <Pressable onPress={onClose} accessibilityRole="button" accessibilityLabel="Zatvori galeriju" style={s.close}><Text style={s.closeText}>×</Text></Pressable>
      </View>
      <View style={s.viewerBottom}><Text style={s.counter}>{String(currentIndex + 1).padStart(2, '0')} / {String(items.length).padStart(2, '0')}</Text><Text style={s.swipeHint}>PREVUCITE ZA SLJEDEĆU FOTOGRAFIJU</Text></View>
    </View>
  </Modal>;
}

export function ClubContentList({ title, feed, kind }: { title: string; feed: ClubFeed; kind: 'team' | 'match' | 'news' | 'standing' | 'album' }) {
  const items = kind === 'match' ? sortedMatches(feed.items) : feed.items;
  const isGallery = kind === 'team' || kind === 'album';
  const [galleryStart, setGalleryStart] = useState<number | null>(null);
  const photos = isGallery ? items.filter((item) => value(item, ['imageUrl', 'coverImageUrl', 'photoUrl'])) : [];
  return <Card>
    <View style={styles.row}><Text style={s.sectionHeading}>{title.toLocaleUpperCase('bs-BA')}</Text><Text style={s.count}>{feed.loading ? 'UČITAVANJE…' : String(items.length).padStart(2, '0')}</Text></View>
    <View style={styles.divider} />
    {feed.error ? <Text style={styles.empty}>{feed.error}</Text> : items.length === 0 ? <Text style={styles.empty}>{feed.loading ? 'Učitavanje sadržaja…' : 'Nema objavljenih podataka.'}</Text> : isGallery ? <View style={s.gallery}>{items.slice(0, 12).map((item) => {
      const photoIndex = photos.findIndex((photo) => photo.id === item.id);
      return <GalleryTile key={item.id} item={item} kind={kind === 'album' ? 'album' : 'team'} onPress={photoIndex >= 0 ? () => setGalleryStart(photoIndex) : undefined} />;
    })}</View> : items.slice(0, 12).map((item) => {
      if (kind === 'match') return <MatchCard key={item.id} item={item} />;
      const titleText = value(item, ['teamName', 'name', 'title'], kind === 'standing' ? 'Tabela takmičenja' : 'Novost');
      const detailKeys = kind === 'standing' ? ['position', 'played', 'points', 'setsWon', 'setsLost'] : ['publishedAt', 'date', 'summary', 'description'];
      const detail = detailKeys.map((key) => item[key]).filter((v) => typeof v === 'string' || typeof v === 'number').join(' · ');
      const imageUrl = value(item, ['imageUrl', 'coverImageUrl', 'photoUrl']);
      const link = value(item, ['url', 'link']);
      return <Pressable key={item.id} onPress={() => { if (link.startsWith('http')) void Linking.openURL(link); }} style={[styles.row, s.simpleRow]}>
        {imageUrl ? <Image source={{ uri: imageUrl }} style={s.newsPhoto} /> : null}
        <View style={{ flex: 1 }}><Text style={kind === 'news' ? s.newsTitle : s.standingName}>{titleText}</Text>{detail ? <Text style={s.simpleMeta}>{detail}</Text> : null}</View>
      </Pressable>;
    })}
    {galleryStart !== null && photos.length > 0 ? <FullScreenGallery items={photos} initialIndex={galleryStart} onClose={() => setGalleryStart(null)} /> : null}
  </Card>;
}

const s = {
  sectionHeading: { color: C.ink, fontSize: 13, fontWeight: '900' as const, letterSpacing: 1.2 },
  count: { color: C.muted, fontSize: 10, fontWeight: '800' as const, letterSpacing: 1 },
  divider: { height: 1, backgroundColor: C.line, marginVertical: 12 },
  empty: { color: C.muted, fontSize: 13, textAlign: 'center' as const, paddingVertical: 18 },
  gallery: { flexDirection: 'row' as const, flexWrap: 'wrap' as const, gap: 10 },
  tile: { width: '48%' as const, borderRadius: 7, overflow: 'hidden' as const, backgroundColor: '#111317', borderWidth: 1, borderColor: C.line },
  photoFrame: { position: 'relative' as const, width: '100%' as const, height: 150, overflow: 'hidden' as const, backgroundColor: '#111317' },
  photo: { width: '100%' as const, height: 150, backgroundColor: '#22252B' },
  leftCut: { position: 'absolute' as const, top: 0, bottom: 0, left: -12, width: 24, backgroundColor: '#111317', transform: [{ skewX: '-5deg' }] },
  rightCut: { position: 'absolute' as const, top: 0, bottom: 0, right: -12, width: 24, backgroundColor: '#111317', transform: [{ skewX: '5deg' }] },
  photoPlaceholder: { alignItems: 'center' as const, justifyContent: 'center' as const },
  initials: { color: '#F0F0F2', fontSize: 30, fontWeight: '900' as const, letterSpacing: 2 },
  tileInfo: { padding: 11, minHeight: 59 },
  tileTitle: { color: C.ink, fontSize: 13, fontWeight: '800' as const },
  uppercase: { textTransform: 'uppercase' as const, letterSpacing: 0.5 },
  tileMeta: { color: C.muted, fontSize: 11, marginTop: 4 },
  match: { backgroundColor: '#111317', borderWidth: 1, borderColor: C.line, borderRadius: 10, padding: 13, marginBottom: 10 },
  matchTop: { flexDirection: 'row' as const, alignItems: 'center' as const, justifyContent: 'space-between' as const, gap: 8 },
  competition: { flex: 1, color: C.muted, fontSize: 10, fontWeight: '800' as const, letterSpacing: 1 },
  status: { borderRadius: 5, paddingHorizontal: 7, paddingVertical: 4 },
  upcoming: { backgroundColor: '#3A2023' },
  finished: { backgroundColor: '#25272B' },
  statusText: { fontSize: 9, fontWeight: '900' as const, letterSpacing: 0.8 },
  teams: { flexDirection: 'row' as const, alignItems: 'center' as const, justifyContent: 'space-between' as const, gap: 8, paddingVertical: 18 },
  teamName: { flex: 1, color: C.muted, fontSize: 12, fontWeight: '800' as const, textAlign: 'center' as const },
  ourTeam: { color: C.ink },
  score: { minWidth: 70, textAlign: 'center' as const, color: '#FFFFFF', fontSize: 23, fontWeight: '900' as const, letterSpacing: 1 },
  matchBottom: { borderTopWidth: 1, borderTopColor: C.line, paddingTop: 9, flexDirection: 'row' as const, justifyContent: 'space-between' as const, gap: 8 },
  matchMeta: { flex: 1, color: C.muted, fontSize: 10 },
  simpleRow: { alignItems: 'center' as const, paddingVertical: 10 },
  newsPhoto: { width: 54, height: 54, borderRadius: 7, marginRight: 11, backgroundColor: '#25272B' },
  newsTitle: { color: C.ink, fontWeight: '800' as const, fontSize: 14 },
  standingName: { color: C.ink, fontWeight: '700' as const, fontSize: 13 },
  simpleMeta: { color: C.muted, fontSize: 11, marginTop: 4 },
  viewer: { flex: 1, backgroundColor: '#050607' },
  viewerTop: { position: 'absolute' as const, top: 0, left: 0, right: 0, paddingTop: 54, paddingHorizontal: 18, paddingBottom: 16, flexDirection: 'row' as const, alignItems: 'center' as const, gap: 14, backgroundColor: 'rgba(0,0,0,0.42)' },
  viewerTitle: { color: '#FFFFFF', fontSize: 13, fontWeight: '900' as const, letterSpacing: 1.2 },
  viewerSub: { color: 'rgba(255,255,255,0.68)', fontSize: 9, fontWeight: '700' as const, letterSpacing: 1.1, marginTop: 5 },
  close: { width: 42, height: 42, borderRadius: 21, backgroundColor: 'rgba(255,255,255,0.16)', alignItems: 'center' as const, justifyContent: 'center' as const },
  closeText: { color: '#FFFFFF', fontSize: 30, lineHeight: 34, fontWeight: '300' as const },
  viewerBottom: { position: 'absolute' as const, bottom: 0, left: 0, right: 0, paddingBottom: 34, paddingTop: 16, alignItems: 'center' as const, backgroundColor: 'rgba(0,0,0,0.4)' },
  counter: { color: '#FFFFFF', fontSize: 13, fontWeight: '900' as const, letterSpacing: 1.5 },
  swipeHint: { color: 'rgba(255,255,255,0.68)', fontSize: 9, fontWeight: '700' as const, letterSpacing: 1, marginTop: 6 },
};
