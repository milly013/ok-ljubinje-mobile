import { Linking, Text } from 'react-native';
import { ClubContentList } from '@/components/club-content-list';
import { C, Card, Page, styles } from '@/components/ui';
import { useClubFeed, useGalleryPhotos } from '@/hooks/use-club-feed';

export default function ClubScreen() {
  const albums = useClubFeed('galleryAlbums', [['active', true]]);
  const sponsors = useClubFeed('sponsors', [['active', true]]);
  const photos = useGalleryPhotos(albums.items.map((album) => album.id));
  return <Page title="Klub" sub="O klubu, partneri i galerija">
    <Card style={{ backgroundColor: C.pale }}>
      <Text style={styles.section}>Odbojkaški klub Ljubinje</Text>
      <Text style={{ color: C.muted, lineHeight: 21, marginTop: 8 }}>Zvanični sadržaj kluba: ekipe, takmičenja, vijesti i fotografije.</Text>
      <Text style={{ color: C.onDark, fontSize: 13, fontWeight: '700', marginTop: 10 }}>okljubinje.com</Text>
      <Text onPress={() => void Linking.openURL('https://okljubinje.com')} style={{ color: C.onDark, textDecorationLine: 'underline', marginTop: 6 }}>Otvori zvaničnu stranicu</Text>
    </Card>
    <ClubContentList title="Galerija" feed={albums} kind="album" />
    <ClubContentList title="Fotografije" feed={photos} kind="album" />
    <ClubContentList title="Partneri i sponzori" feed={sponsors} kind="team" />
  </Page>;
}
