import { createElement as h } from "react";
import { Text, View, useWindowDimensions } from "react-native";
import { C, Card, styles } from "@/components/ui";
import { useClubFeed, type ClubFeed } from "@/hooks/use-club-feed";
import type { ClubDocument } from "@/lib/firebase";

function value(item: ClubDocument, key: string, fallback = ""): string {
  const v = item[key];
  return typeof v === "string" || typeof v === "number" ? String(v) : fallback;
}
function dateOf(item: ClubDocument): Date | null {
  const start = item.start;
  const date =
    start instanceof Date
      ? start
      : start &&
          typeof start === "object" &&
          "toDate" in start &&
          typeof start.toDate === "function"
        ? start.toDate()
        : typeof start === "string" || typeof start === "number"
          ? new Date(start)
          : null;
  return date instanceof Date && !Number.isNaN(date.getTime()) ? date : null;
}
function selectionMatches(
  matches: ClubDocument[],
  teams: ClubDocument[],
  gender: string,
) {
  const genderTeams = teams.filter((t) => t.gender === gender);
  const seniors = genderTeams.filter((t) =>
    /senior|сениор/i.test(value(t, "name")),
  );
  const ids = new Set(
    (seniors.length
      ? seniors
      : genderTeams.filter(
          (t) =>
            !/pionir|kadet|junior|pjetli|пионир|кадет|јуниор|пјетли/i.test(
              value(t, "name"),
            ),
        )
    ).map((t) => t.id),
  );
  const items = matches.filter(
    (m) => typeof m.teamId === "string" && ids.has(m.teamId),
  );
  const now = Date.now();
  const time = (m: ClubDocument) => dateOf(m)?.getTime() ?? NaN;
  return {
    next: items
      .filter(
        (m) =>
          ["upcoming", "cancelled", "postponed"].includes(value(m, "status")) &&
          time(m) >= now,
      )
      .sort((a, b) => time(a) - time(b))[0],
    last: items
      .filter((m) => m.status === "finished" && time(m) <= now)
      .sort((a, b) => time(b) - time(a))[0],
  };
}
function clubName(rows: ClubDocument[]): string {
  const row = rows.find((r) => r.isOurClub === true);
  return row
    ? value(row, "teamName", "Naziv našeg kluba nije podešen") ||
        "Naziv našeg kluba nije podešen"
    : "Naziv našeg kluba nije podešen";
}
function formatDate(date: Date, withTime: boolean): string {
  const two = (n: number) => String(n).padStart(2, "0");
  const day =
    two(date.getDate()) +
    "." +
    two(date.getMonth() + 1) +
    "." +
    date.getFullYear() +
    ".";
  return withTime
    ? day + " " + two(date.getHours()) + ":" + two(date.getMinutes())
    : day;
}
function MatchCard({
  match,
  next,
  club,
}: {
  match?: ClubDocument;
  next: boolean;
  club: string;
}) {
  const wide = useWindowDimensions().width >= 650;
  const fg = next ? C.ink : "#FFFFFF";
  const sub = next ? C.muted : "#FCE1E4";
  const opponent = match
    ? value(match, "opponentName", "Protivnik nije unesen")
    : "";
  const label =
    match?.home === true ? club + " vs " + opponent : opponent + " vs " + club;
  const date = match && dateOf(match);
  const competition = match ? value(match, "competition") : "";
  const location = match ? value(match, "location") : "";
  const status =
    match?.status === "cancelled"
      ? "Otkazana"
      : match?.status === "postponed"
        ? "Odgođena"
        : "";
  return h(
    Card,
    {
      style: {
        flex: wide ? 1 : undefined,
        backgroundColor: next ? C.white : C.green,
        borderColor: next ? C.line : C.green,
      },
    },
    h(
      Text,
      { style: { color: fg, fontSize: 14, fontWeight: "900" } },
      next ? "Sljedeća utakmica" : "Posljednji rezultat",
    ),
    !match
      ? h(
          Text,
          { style: { color: sub, marginTop: 10 } },
          next
            ? "Trenutno nema zakazane utakmice."
            : "Još nema unesenih rezultata.",
        )
      : h(
          View,
          { style: { gap: 6, marginTop: 10 } },
          competition ? h(Text, { style: { color: sub } }, competition) : null,
          h(
            Text,
            { style: { color: fg, fontSize: 17, fontWeight: "800" } },
            label,
          ),
          status
            ? h(Text, { style: { color: fg, fontWeight: "700" } }, status)
            : null,
          !next
            ? h(
                Text,
                { style: { color: fg, fontSize: 24, fontWeight: "900" } },
                value(match, "homeScore", "-") +
                  " : " +
                  value(match, "awayScore", "-"),
              )
            : null,
          date
            ? h(
                Text,
                { style: { color: fg, fontWeight: "700" } },
                formatDate(date, next),
              )
            : null,
          location ? h(Text, { style: { color: sub } }, location) : null,
        ),
  );
}
function Selection({
  title,
  gender,
  matches,
  teams,
  standings,
  wide,
}: {
  title: string;
  gender: string;
  matches: ClubFeed;
  teams: ClubFeed;
  standings: ClubFeed;
  wide: boolean;
}) {
  const loading = matches.loading || teams.loading || standings.loading;
  const error = matches.error || teams.error || standings.error;
  const data = selectionMatches(matches.items, teams.items, gender);
  const club = clubName(standings.items);
  return h(
    View,
    { style: { gap: 10 } },
    h(Text, { style: styles.section }, title),
    loading
      ? h(Text, { style: { color: C.muted } }, "Učitavanje utakmica...")
      : error
        ? h(
            Text,
            { style: { color: C.red } },
            "Podaci o utakmicama trenutno nisu dostupni.",
          )
        : h(
            View,
            { style: { flexDirection: wide ? "row" : "column", gap: 10 } },
            h(MatchCard, { match: data.next, next: true, club }),
            h(MatchCard, { match: data.last, next: false, club }),
          ),
  );
}
export function HomeMatches() {
  const matches = useClubFeed("matches");
  const teams = useClubFeed("tams");
  const men = useClubFeed("standings");
  const women = useClubFeed("standingsWomen");
  const wide = useWindowDimensions().width >= 650;
  return h(
    View,
    { style: { gap: 18 } },
    h(Selection, {
      title: "Seniori",
      gender: "male",
      matches,
      teams,
      standings: men,
      wide,
    }),
    h(Selection, {
      title: "Seniorke",
      gender: "female",
      matches,
      teams,
      standings: women,
      wide,
    }),
  );
}
