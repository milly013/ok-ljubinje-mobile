import { ClubContentList } from '@/components/club-content-list';
import { Page } from '@/components/ui';
import { useClubFeed } from '@/hooks/use-club-feed';

export default function TeamsScreen() {
  const teams = useClubFeed('tams');
  const players = useClubFeed('players', [['active', true]]);
  return <Page title="Timovi" sub="Ekipe Odbojkaškog kluba Ljubinje">
    <ClubContentList title="Ekipe" feed={teams} kind="team" />
    <ClubContentList title="Igrači i igračice" feed={players} kind="team" />
  </Page>;
}
