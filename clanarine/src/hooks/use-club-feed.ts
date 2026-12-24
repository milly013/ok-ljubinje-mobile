import { useEffect, useState } from 'react';
import { onSnapshot, query, where } from 'firebase/firestore';
import { clubCollection, type ClubDocument } from '@/lib/firebase';

export type ClubFeed = { items: ClubDocument[]; loading: boolean; error: string | null };
const initialFeed: ClubFeed = { items: [], loading: true, error: null };

export function useClubFeed(name: string, filters: [string, unknown][] = []) {
  const [feed, setFeed] = useState<ClubFeed>(initialFeed);
  const filterKey = JSON.stringify(filters);
  useEffect(() => {
    const constraints = filters.map(([field, value]) => where(field, '==', value));
    return onSnapshot(query(clubCollection(name), ...constraints), (snapshot) => {
      setFeed({ items: snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() })), loading: false, error: null });
    }, () => setFeed({ items: [], loading: false, error: 'Podaci trenutno nisu dostupni.' }));
    // filterKey keeps this listener stable while callers create filter arrays inline.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [name, filterKey]);
  return feed;
}

export function useGalleryPhotos(albumIds: string[]) {
  const key = [...albumIds].sort().join('|');
  const [state, setState] = useState<{ key: string; feed: ClubFeed }>({ key: '', feed: initialFeed });
  useEffect(() => {
    if (!albumIds.length) return;
    const safeIds = [...new Set(albumIds)].slice(0, 30);
    return onSnapshot(query(clubCollection('galleryImages'), where('active', '==', true), where('albumId', 'in', safeIds)), (snapshot) => {
      setState({ key, feed: { items: snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() })), loading: false, error: null } });
    }, () => setState({ key, feed: { items: [], loading: false, error: 'Galerija trenutno nije dostupna.' } }));
    // The serialized key is the stable dependency for this album list.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);
  if (!key) return { items: [], loading: false, error: null };
  return state.key === key ? state.feed : { items: [], loading: true, error: null };
}
