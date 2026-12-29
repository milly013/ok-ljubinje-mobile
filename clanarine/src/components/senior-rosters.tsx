import { router } from "expo-router";
import { useState } from 'react';
import {
  Image,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { Card, C } from "@/components/ui";
import type { ClubFeed } from "@/hooks/use-club-feed";
import type { ClubDocument } from "@/lib/firebase";

type Gender = "male" | "female";
const logo = require("../../assets/images/headerLogo.png");
const stringValue = (value: unknown) =>
  typeof value === "string" ? value : "";

export function getSeniorTeams(
  teams: ClubDocument[],
  gender: Gender,
): ClubDocument[] {
  const byGender = teams
    .filter((team) => team.gender === gender)
    .sort(
      (a, b) =>
        (typeof a.order === "number" ? a.order : 999999) -
        (typeof b.order === "number" ? b.order : 999999),
    );
  const seniors = byGender.filter((team) =>
    /senior|сениор/i.test(stringValue(team.name)),
  );
  return seniors.length
    ? seniors
    : byGender.filter(
        (team) =>
          !/pionir|kadet|junior|pjetli|пионир|кадет|јуниор|пјетли/i.test(
            stringValue(team.name),
          ),
      );
}
export function getSeniorRoster(
  teams: ClubDocument[],
  players: ClubDocument[],
  gender: Gender,
): ClubDocument[] {
  const roster = new Map<string, ClubDocument>();
  for (const team of getSeniorTeams(teams, gender)) {
    for (const player of players) {
      if (
        player.teamId === team.id ||
        (Array.isArray(player.teamIds) && player.teamIds.includes(team.id))
      )
        roster.set(player.id, player);
    }
  }
  return [...roster.values()];
}

function Player({ player }: { player: ClubDocument }) {
  const uri = stringValue(player.imageUrl);
  const [failed, setFailed] = useState(false);
  const name = [stringValue(player.name), stringValue(player.surname)]
    .filter(Boolean)
    .join(" ");
  const number =
    typeof player.dressnumber === "number" ||
    typeof player.dressnumber === "string"
      ? String(player.dressnumber)
      : "";
  return (
    <View style={s.player}>
      <Image
        source={uri && !failed ? { uri } : logo}
        onError={() => setFailed(true)}
        style={s.photo}
        accessibilityLabel={name}
      />
      <Text style={s.name}>{name}</Text>
      {number !== "" && <Text style={s.detail}>#{number}</Text>}
      <Text style={s.detail}>{stringValue(player.position)}</Text>
    </View>
  );
}

function RosterRow({
  title,
  gender,
  teams,
  players,
}: {
  title: string;
  gender: Gender;
  teams: ClubFeed;
  players: ClubFeed;
}) {
  const selections = getSeniorTeams(teams.items, gender);
  const items = getSeniorRoster(teams.items, players.items, gender);
  const message =
    teams.loading || players.loading
      ? "Učitavanje ekipe..."
      : teams.error ||
        players.error ||
        (items.length === 0 ? "Igrači ove selekcije još nisu uneseni." : "");
  return (
    <Card style={s.card}>
      <View style={s.heading}>
        <Text style={s.title}>{title}</Text>
        {!message && selections.length > 0 && (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={"Cijela ekipa: " + title}
            onPress={() =>
              router.push({ pathname: "/teams/[id]", params: { id: selections[0].id } })
            }
          >
            <Text style={s.link}>CIJELA EKIPA →</Text>
          </Pressable>
        )}
      </View>
      {message ? (
        <Text style={s.message}>{message}</Text>
      ) : (
        <ScrollView
          horizontal
          nestedScrollEnabled
          showsHorizontalScrollIndicator
          accessibilityLabel={"Igrači: " + title}
          contentContainerStyle={s.list}
        >
          {items.map((player) => (
            <Player key={player.id + ':' + stringValue(player.imageUrl)} player={player} />
          ))}
        </ScrollView>
      )}
    </Card>
  );
}

export function SeniorRosters({
  teams,
  players,
}: {
  teams: ClubFeed;
  players: ClubFeed;
}) {
  return (
    <>
      <RosterRow
        title="SENIORI"
        gender="male"
        teams={teams}
        players={players}
      />
      <RosterRow
        title="SENIORKE"
        gender="female"
        teams={teams}
        players={players}
      />
    </>
  );
}

const s = StyleSheet.create({
  card: { backgroundColor: C.white, padding: 16 },
  heading: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 16,
    gap: 8,
  },
  title: { color: C.ink, fontSize: 18, fontWeight: "900" },
  link: { color: C.onDark, fontSize: 12, fontWeight: "800" },
  list: { gap: 8, paddingBottom: 8 },
  player: { width: 108, alignItems: "center" },
  photo: {
    width: 68,
    height: 68,
    borderRadius: 34,
    backgroundColor: C.bg,
    marginBottom: 8,
  },
  name: {
    color: C.ink,
    fontSize: 13,
    fontWeight: "700",
    textAlign: "center",
    lineHeight: 16,
  },
  detail: { color: C.muted, fontSize: 11, textAlign: "center", lineHeight: 15 },
  message: { color: C.muted, fontSize: 14 },
});
