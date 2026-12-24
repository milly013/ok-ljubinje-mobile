import { ClubContentList } from '@/components/club-content-list';
import { Page } from '@/components/ui';
import { useClubFeed } from '@/hooks/use-club-feed';

export default function NewsScreen() {
  const news = useClubFeed('news', [['published', true]]);
  return <Page title="Novosti" sub="Aktuelne vijesti i objave kluba">
    <ClubContentList title="Objavljene novosti" feed={news} kind="news" />
  </Page>;
}
