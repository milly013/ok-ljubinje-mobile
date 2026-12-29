import { router, type Href } from "expo-router";
import { Platform, Pressable, StyleSheet, Text, View } from "react-native";
import { C, Card, Page } from "@/components/ui";
import { useClubFeed } from "@/hooks/use-club-feed";
const categories = [
  "Seniori",
  "Seniorke",
  "Juniori",
  "Juniorke",
  "Kadeti",
  "Kadetkinje",
  "Pioniri",
  "Pionirke",
];
export default function TeamsScreen() {
  const teams = useClubFeed("tams");
  return (
    <View
      style={{
        flex: 1,
        paddingTop: Platform.OS === "web" ? 56 : 0,
        backgroundColor: C.bg,
      }}
    >
      <Page title="Timovi" sub="Izaberite selekciju Odbojkaškog kluba Ljubinje">
        <Card>
          <Text style={s.heading}>NAŠE SELEKCIJE</Text>
          {teams.loading ? (
            <Text style={s.meta}>Učitavanje timova...</Text>
          ) : teams.error ? (
            <Text style={s.meta}>{teams.error}</Text>
          ) : (
            <View style={s.grid}>
              {categories.map((label) => {
                const team = teams.items.find(
                  (item) =>
                    typeof item.name === "string" &&
                    item.name.trim().toLowerCase() === label.toLowerCase(),
                );
                return (
                  <Pressable
                    key={label}
                    accessibilityRole="button"
                    accessibilityLabel={
                      team ? `Otvori ${label}` : `${label}: nema podataka`
                    }
                    disabled={!team}
                    onPress={() =>
                      team &&
                      router.push({
                        pathname: "/teams/[id]",
                        params: { id: team.id },
                      } as Href)
                    }
                    style={({ pressed }) => [
                      s.tile,
                      pressed && { opacity: 0.75 },
                    ]}
                  >
                    <View style={s.accent} />
                    <View style={s.copy}>
                      <Text style={s.name}>{label}</Text>
                      <Text style={s.meta}>
                        {team ? "Prikaži igrače" : "Nema podataka"}
                      </Text>
                    </View>
                    {team ? <Text style={s.arrow}>›</Text> : null}
                  </Pressable>
                );
              })}
            </View>
          )}
        </Card>
      </Page>
    </View>
  );
}
const s = StyleSheet.create({
  heading: {
    color: C.ink,
    fontSize: 13,
    fontWeight: "900",
    letterSpacing: 1,
    marginBottom: 14,
  },
  grid: { flexDirection: "row", flexWrap: "wrap", gap: 10 },
  tile: {
    width: "48%",
    flexGrow: 1,
    minWidth: 130,
    minHeight: 86,
    backgroundColor: C.pale,
    borderColor: C.line,
    borderWidth: 1,
    borderRadius: 10,
    overflow: "hidden",
    flexDirection: "row",
    alignItems: "center",
  },
  accent: { width: 4, alignSelf: "stretch", backgroundColor: C.green },
  copy: { flex: 1, padding: 14 },
  name: { color: C.ink, fontSize: 18, fontWeight: "900" },
  meta: { color: C.muted, fontSize: 13, marginTop: 5 },
  arrow: { color: C.onDark, fontSize: 30, paddingRight: 14 },
});
