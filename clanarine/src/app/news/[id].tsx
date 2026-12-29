import { useEffect, useState } from 'react';
import { useLocalSearchParams, useRouter, type Href } from 'expo-router';
import { documentId, onSnapshot, query, Timestamp, where } from 'firebase/firestore';
import { Image, Pressable, StyleSheet, Text, View } from 'react-native';
import { C, Card, Page } from '@/components/ui';
import { clubCollection, type ClubDocument } from '@/lib/firebase';
export default function NewsDetail() {
    const router = useRouter();
    const { id } = useLocalSearchParams<{ id: string }>();
    const [item, setItem] = useState<ClubDocument | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(false);
    const [ratio, setRatio] = useState(4 / 3);
    const [imageFailed, setImageFailed] = useState(false);
    useEffect(() => {
        setItem(null); setLoading(true); setError(false); setImageFailed(false); setRatio(4 / 3);
        if (typeof id !== 'string' || !id || id.includes('/')) { setLoading(false); return; }
        const q = query(clubCollection('news'), where(documentId(), '==', id), where('published', '==', true));
        return onSnapshot(q, (snapshot) => { const doc = snapshot.docs[0]; setItem(doc ? { id: doc.id, ...doc.data() } : null); setLoading(false); }, () => { setError(true); setLoading(false); });

    }, [id]);
    const title = typeof item?.title === 'string' ? item.title : 'Novost';
    const content = typeof item?.content === 'string' ? item.content : '';
    const image = typeof item?.imageUrl === 'string' ? item.imageUrl : '';
    useEffect(() => { let active = true; setRatio(4 / 3); setImageFailed(false); if (image) Image.getSize(image, (width, height) => { if (active && width > 0 && height > 0) setRatio(width / height); }, () => {}); return () => { active = false; }; }, [image]);
    const publishedAt = item?.createdAt instanceof Timestamp ? item.createdAt.toDate() : null;
    const date = publishedAt ? `${String(publishedAt.getDate()).padStart(2, '0')}.${String(publishedAt.getMonth() + 1).padStart(2, '0')}.${publishedAt.getFullYear()}.` : '';
    const goBack = () => router.replace('/news' as Href);
    return (
        <Page title="Novosti">
            <View style={s.wrapper}>
                <Pressable accessibilityRole="button" onPress={goBack}><Text style={s.link}>← Sve vijesti</Text></Pressable>
                <Card>
                {loading ? <Text style={s.meta}>Učitavanje vijesti...</Text> : error ? <Text style={s.meta}>Vijest trenutno nije dostupna.</Text> : !item ? <Text style={s.meta}>Ova vijest ne postoji ili više nije objavljena.</Text> : (
                    <View>
                    <Text style={s.eyebrow}>AKTUELNOSTI IZ KLUBA</Text>
                    {date ? <Text style={s.meta}>{date}</Text> : null}
                    <Text style={s.title}>{title}</Text>
                    {image && !imageFailed ? <Image accessibilityLabel={title} source={{ uri: image }} resizeMode="contain" style={[s.image, { aspectRatio: ratio }]} onError={() => setImageFailed(true)} /> : null}
                                                <Text style={s.content}>{content}</Text>
                        <Pressable accessibilityRole="button" onPress={goBack}><Text style={s.link}>← Povratak na sve vijesti</Text></Pressable>
                        </View>

                )}
                </Card>
                </View>
                </Page>

            );
}
const s = StyleSheet.create({
    wrapper: { width: '100%', maxWidth: 720, alignSelf: 'center', gap: 12 },
    link: { color: C.red, fontSize: 14, fontWeight: '800', paddingVertical: 8 },
    eyebrow: { color: C.red, fontSize: 12, fontWeight: '900', letterSpacing: 1, marginBottom: 10 },
    meta: { color: C.muted, fontSize: 13, lineHeight: 20 },
    title: { color: C.ink, fontSize: 26, fontWeight: '900', marginTop: 8, marginBottom: 18 },
    image: { width: '100%', backgroundColor: C.bg, borderRadius: 8 },
    content: { color: C.ink, fontSize: 16, lineHeight: 26, marginVertical: 20 },

});