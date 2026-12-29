import { ScrollView, StyleSheet, Text, View } from "react-native";
import { ClubContentList } from "@/components/club-content-list";
import { C, Card, Page } from "@/components/ui";
import { useClubFeed, type ClubFeed } from "@/hooks/use-club-feed";

const display = (value: unknown) =>
  typeof value === "number" && Number.isFinite(value)
    ? String(value)
    : typeof value === "string" && value.trim()
      ? value
      : "—";
const position = (value: unknown) => {
  const n =
    typeof value === "number" || typeof value === "string"
      ? Number(value)
      : NaN;
  return Number.isFinite(n) && n > 0 ? n : Number.POSITIVE_INFINITY;
};
const widths = [32, 152, 38, 34, 34, 54, 42];

function TableRow({
  cells,
  header = false,
  highlight = false,
}: {
  cells: string[];
  header?: boolean;
  highlight?: boolean;
}) {
  return (
    <View style={[s.row, highlight && s.ourRow]}>
      {cells.map((cell, i) => (
        <Text
          key={i}
          numberOfLines={i === 1 ? 2 : 1}
          style={[
            s.cell,
            { width: widths[i] },
            i === 1 && s.team,
            header && s.heading,
            highlight && s.ourText,
          ]}
        >
          {cell}
        </Text>
      ))}
    </View>
  );
}

function StandingTable({ title, feed }: { title: string; feed: ClubFeed }) {
  const items = [...feed.items].sort(
    (a, b) => position(a.position) - position(b.position),
  );
  const message = feed.loading
    ? "Učitavanje tabele..."
    : feed.error
      ? feed.error
      : items.length === 0
        ? "Nema objavljenih podataka."
        : "";
  const rows = items.map((item) => (
    <TableRow
      key={item.id}
      highlight={item.isOurClub === true}
      cells={[
        display(item.position),
        display(item.teamName),
        display(item.played),
        display(item.wins),
        display(item.losses),
        `${display(item.setsWon)}:${display(item.setsLost)}`,
        display(item.points),
      ]}
    />
  ));
  const table = (
    <ScrollView horizontal>
      <View>
        <TableRow
          header
          cells={["#", "Ekipa", "U", "P", "I", "Setovi", "Bod"]}
        />
        {rows}
      </View>
    </ScrollView>
  );
  return (
    <Card>
      <Text style={s.title}>{title}</Text>
      {message ? <Text style={s.note}>{message}</Text> : table}
      {!message && (
        <Text style={s.note}>U - utakmice, P - pobjede, I - porazi</Text>
      )}
    </Card>
  );
}

export default function CompetitionsScreen() {
  const seniorStandings = useClubFeed("standings");
  const womenStandings = useClubFeed("standingsWomen");
  const matches = useClubFeed("matches");
  const cupRS = {
    ...matches,
    items: matches.items.filter(
      (item) =>
        /(kup|cup|куп)/i.test(String(item.competition ?? "")) &&
        /(^|[^a-zа-я])(rs|рс)([^a-zа-я]|$)|republik[ae]\s+srpsk|републик[ае]\s+српск/i.test(
          String(item.competition ?? ""),
        ),
    ),
  };
  return (
    <Page title="Takmičenja" sub="Podaci iz klupske baze">
      <StandingTable title="Prva liga RS — seniori" feed={seniorStandings} />
      <StandingTable title="Prva liga RS — seniorke" feed={womenStandings} />
      <ClubContentList title="Kup RS" feed={cupRS} kind="match" />
      <ClubContentList title="Sve utakmice" feed={matches} kind="match" />
    </Page>
  );
}

const s = StyleSheet.create({
  title: { color: C.ink, fontSize: 15, fontWeight: "900", marginBottom: 12 },
  row: {
    flexDirection: "row",
    alignItems: "center",
    borderBottomWidth: 1,
    borderBottomColor: C.line,
    minHeight: 40,
  },
  cell: {
    color: C.ink,
    fontSize: 12,
    textAlign: "center",
    paddingVertical: 8,
    paddingHorizontal: 3,
  },
  team: { textAlign: "left", fontWeight: "700" },
  heading: { color: C.muted, fontSize: 11, fontWeight: "800" },
  ourRow: { backgroundColor: C.pale },
  ourText: { color: C.ink, fontWeight: "900" },
  note: { color: C.muted, fontSize: 11, marginTop: 10 },
});
