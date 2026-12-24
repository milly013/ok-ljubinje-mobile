import { ClubContentList } from '@/components/club-content-list';
import { Page } from '@/components/ui';
import { useClubFeed } from '@/hooks/use-club-feed';

export default function CompetitionsScreen() {
  const seniorStandings = useClubFeed('standings');
  const womenStandings = useClubFeed('standingsWomen');
  const matches = useClubFeed('matches');
  return <Page title="Takmičenja" sub="Rezultati i plasmani ekipa">
    <ClubContentList title="Liga seniori" feed={seniorStandings} kind="standing" />
    <ClubContentList title="Liga seniorke" feed={womenStandings} kind="standing" />
    <ClubContentList title="Utakmice" feed={matches} kind="match" />
  </Page>;
}
