import { router, useLocalSearchParams, type Href } from "expo-router";
import { useState } from "react";
import {
  Image,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { C, Card, Page } from "@/components/ui";
import { useClubFeed } from "@/hooks/use-club-feed";
import type { ClubDocument } from "@/lib/firebase";
const logo = require("../../../assets/images/headerLogo.png");
const value = (v: unknown) =>
  typeof v === "string" || typeof v === "number" ? String(v) : "";
const fullName = (p: ClubDocument) =>
  [value(p.name), value(p.surname)].filter(Boolean).join(" ");
function PlayerCard({ player }: { player: ClubDocument }) {
  const [failed, setFailed] = useState(false);
  const uri = value(player.imageUrl);
  const name = fullName(player) || "Igrač";
  const number = value(player.dressnumber);
  return (
    <View style={s.player}>
      <Image
        source={uri && !failed ? { uri } : logo}
        onError={() => setFailed(true)}
        resizeMode={uri && !failed ? "cover" : "contain"}
        accessibilityLabel={name}
        style={s.photo}
      />
      <View style={s.playerCopy}>
        {number ? <Text style={s.number}>#{number}</Text> : null}
        <Text style={s.name}>{name}</Text>
        {value(player.position) ? (
          <Text style={s.meta}>{value(player.position)}</Text>
        ) : null}
        {value(player.birthYear) ? (
          <Text style={s.meta}>Godište: {value(player.birthYear)}</Text>
        ) : null}
      </View>
    </View>
  );
}
export default function TeamDetail() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const teams = useClubFeed("tams");
  const players = useClubFeed("players", [["active", true]]);
  const team = teams.items.find((item) => item.id === id);
  const roster = players.items.filter(
    (p) =>
      p.teamId === id || (Array.isArray(p.teamIds) && p.teamIds.includes(id)),
  );
  const coach = roster.find((p) => p.isCoach === true);
  const captain = roster.find((p) => p.isCaptain === true);
  return (
    <View
      style={{
        flex: 1,
        paddingTop: Platform.OS === "web" ? 56 : 0,
        backgroundColor: C.bg,
      }}
    >
      <Page title={value(team?.name) || "Tim"} sub="Odbojkaški klub Ljubinje">
        <Pressable
          accessibilityRole="button"
          onPress={() => router.replace("/teams" as Href)}
        >
          <Text style={s.link}>← Svi timovi</Text>
        </Pressable>
        {teams.loading || players.loading ? (
          <Card>
            <Text style={s.meta}>Učitavanje tima...</Text>
          </Card>
        ) : teams.error || players.error ? (
          <Card>
            <Text style={s.meta}>Podaci o timu trenutno nisu dostupni.</Text>
          </Card>
        ) : !team ? (
          <Card>
            <Text style={s.meta}>Tim nije pronađen.</Text>
          </Card>
        ) : (
          <>
            <Card>
              <Text style={s.info}>
                Trener: {coach ? fullName(coach) : "—"}
              </Text>
              <Text style={s.info}>
                Kapiten: {captain ? fullName(captain) : "—"}
              </Text>
              <Text style={s.info}>Broj igrača: {roster.length}</Text>
            </Card>
            <Card>
              <Text style={s.heading}>IGRAČI I IGRAČICE</Text>
              {roster.length ? (
                <View style={s.grid}>
                  {roster.map((player) => (
                    <PlayerCard key={player.id} player={player} />
                  ))}
                </View>
              ) : (
                <Text style={s.meta}>
                  Nema evidentiranih igrača za ovaj tim.
                </Text>
              )}
            </Card>
          </>
        )}
      </Page>
    </View>
  );
}
const s = StyleSheet.create({
  link: {
    color: C.onDark,
    fontWeight: "800",
    fontSize: 14,
    paddingVertical: 4,
  },
  info: { color: C.ink, fontSize: 15, marginBottom: 6 },
  heading: {
    color: C.ink,
    fontSize: 14,
    fontWeight: "900",
    letterSpacing: 1,
    marginBottom: 14,
  },
  grid: { flexDirection: "row", flexWrap: "wrap", gap: 10 },
  player: {
    width: "48%",
    flexGrow: 1,
    minWidth: 130,
    backgroundColor: C.pale,
    borderColor: C.line,
    borderWidth: 1,
    borderRadius: 10,
    overflow: "hidden",
  },
  photo: { width: "100%", height: 150, backgroundColor: C.white },
  playerCopy: { padding: 12 },
  number: { color: C.onDark, fontWeight: "900", marginBottom: 4 },
  name: { color: C.ink, fontSize: 16, fontWeight: "800" },
  meta: { color: C.muted, fontSize: 13, marginTop: 4 },
});
