#!/usr/bin/env sh
# Buduje paczkę skilla do "Add skills" w claude.ai i do rozpakowania w ~/.claude/skills/.
# Użycie: scripts/package.sh [katalog_wyjściowy]   (domyślnie dist/)
# Wynik: <out>/redaktor-<wersja>.skill oraz <out>/redaktor-<wersja>.zip (ta sama zawartość).
set -eu
ROOT=$(cd "$(dirname "$0")/.." && pwd)
OUT=${1:-"$ROOT/dist"}
mkdir -p "$OUT"
OUT=$(cd "$OUT" && pwd)
NAME=$(sed -n 's/^name: *//p' "$ROOT/SKILL.md" | head -1)
VERSION=$(sed -n 's/^  version: *"\{0,1\}\([^"]*\)"\{0,1\}$/\1/p' "$ROOT/SKILL.md" | head -1)
[ -n "$NAME" ] && [ -n "$VERSION" ] || { echo "Brak name lub metadata.version w SKILL.md" >&2; exit 1; }
STAGE=$(mktemp -d)
trap 'rm -rf "$STAGE"' EXIT
mkdir -p "$STAGE/$NAME" "$OUT"
cp "$ROOT/SKILL.md" "$ROOT/LICENSE" "$ROOT/NOTICE.md" "$ROOT/README.md" "$ROOT/CHANGELOG.md" "$STAGE/$NAME/"
cp -r "$ROOT/references" "$STAGE/$NAME/references"
cp -r "$ROOT/docs" "$STAGE/$NAME/docs"
mkdir -p "$STAGE/$NAME/scripts"
cp "$ROOT/scripts/evidence.mjs" "$ROOT/scripts/glossary.mjs" "$ROOT/scripts/duration.mjs" "$ROOT/scripts/relations.mjs" "$ROOT/scripts/review-doc.mjs" "$ROOT/scripts/audit-pl.mjs" "$ROOT/scripts/hidden.mjs" "$ROOT/scripts/litotes.mjs" "$ROOT/scripts/refusals.mjs" "$ROOT/scripts/scope.mjs" "$ROOT/scripts/clauses.mjs" "$ROOT/scripts/events.mjs" "$ROOT/scripts/register.mjs" "$ROOT/scripts/people.mjs" "$ROOT/scripts/syntax.mjs" "$ROOT/scripts/tables.mjs" "$ROOT/scripts/morfologia.py" "$ROOT/scripts/docx-text.py" "$ROOT/scripts/morphology.mjs" "$ROOT/scripts/meaning.mjs" "$ROOT/scripts/opposites.mjs" "$ROOT/scripts/numerals.mjs" "$ROOT/scripts/order.mjs" "$ROOT/scripts/approx.mjs" "$ROOT/scripts/limits.mjs" "$ROOT/scripts/days.mjs" "$ROOT/scripts/months.mjs" "$ROOT/scripts/dates.mjs" "$ROOT/scripts/dayparts.mjs" "$ROOT/scripts/clock.mjs" "$ROOT/scripts/quarters.mjs" "$ROOT/scripts/rewrite.mjs" "$ROOT/scripts/signs.mjs" "$ROOT/scripts/ranges.mjs" "$ROOT/scripts/emphasis.mjs" "$ROOT/scripts/sections.mjs" "$ROOT/scripts/variants.mjs" "$ROOT/scripts/periods.mjs" "$ROOT/scripts/rhythm.mjs" "$ROOT/scripts/boundaries.mjs" "$ROOT/scripts/sources.mjs" "$ROOT/scripts/tense.mjs" "$ROOT/scripts/swaps.mjs" "$ROOT/scripts/shifts.mjs" "$ROOT/scripts/stages.mjs" "$ROOT/scripts/degree.mjs" "$ROOT/scripts/causes.mjs" "$ROOT/scripts/sequence.mjs" "$ROOT/scripts/voice.mjs" "$ROOT/scripts/ratios.mjs" "$ROOT/scripts/mirrors.mjs" "$ROOT/scripts/costs.mjs" "$ROOT/scripts/exceptions.mjs" "$ROOT/scripts/contrasts.mjs" "$ROOT/scripts/plain.mjs" "$ROOT/scripts/force.mjs" "$ROOT/scripts/absence.mjs" "$ROOT/scripts/points.mjs" "$ROOT/scripts/document.mjs" "$ROOT/scripts/dash.mjs" "$ROOT/scripts/grant.mjs" "$ROOT/scripts/contrast.mjs" "$ROOT/scripts/public-place.mjs" "$ROOT/scripts/procedure.mjs" "$ROOT/scripts/style-name.mjs" "$ROOT/scripts/forms.mjs" "$ROOT/scripts/spelling.mjs" "$ROOT/scripts/endings.mjs" "$ROOT/scripts/letters.mjs" "$ROOT/scripts/cases.mjs" "$ROOT/scripts/prepositions.mjs" "$ROOT/scripts/punctuation.mjs" "$ROOT/scripts/abbreviations.mjs" "$ROOT/scripts/calendar.mjs" "$ROOT/scripts/capitals.mjs" "$ROOT/scripts/quantity.mjs" "$ROOT/scripts/pleonasms.mjs" "$ROOT/scripts/comma.mjs" "$ROOT/scripts/surplus.mjs" "$ROOT/scripts/assistant.mjs" "$ROOT/scripts/headings.mjs" "$ROOT/scripts/insertions.mjs" "$ROOT/scripts/genitives.mjs" "$ROOT/scripts/lint-pl.mjs" "$ROOT/scripts/prose.mjs" "$ROOT/scripts/wraps.mjs" "$ROOT/scripts/moments.mjs" "$ROOT/scripts/phrases.mjs" "$ROOT/scripts/leads.mjs" "$ROOT/scripts/topics.mjs" "$ROOT/scripts/questions.mjs" "$ROOT/scripts/lasting.mjs" "$ROOT/scripts/requests.mjs" "$ROOT/scripts/names.mjs" "$ROOT/scripts/parties.mjs" "$ROOT/scripts/reader.mjs" "$ROOT/scripts/exchange.mjs" "$ROOT/scripts/words.mjs" "$ROOT/scripts/reorder.mjs" "$ROOT/scripts/literals.mjs" "$ROOT/scripts/layout.mjs" "$ROOT/scripts/unicode.mjs" "$STAGE/$NAME/scripts/"
BASE="$OUT/$NAME-$VERSION"
rm -f "$BASE.skill" "$BASE.zip"
# Wyrównaj czas, uprawnienia i kolejność tylko na kopii roboczej.
(
  cd "$STAGE"
  export TZ=UTC LC_ALL=C
  find "$NAME" -type f -exec chmod 644 {} +
  chmod 755 "$NAME/scripts/audit-pl.mjs" "$NAME/scripts/lint-pl.mjs"
  find "$NAME" -type f -exec touch -t 200001010000 {} +
  find "$NAME" -type f | sort | zip -q -X "$BASE.zip" -@
)
cp "$BASE.zip" "$BASE.skill"
(cd "$OUT" && sha256sum "$NAME-$VERSION.skill" "$NAME-$VERSION.zip" > "$NAME-$VERSION.sha256")
echo "$BASE.skill"
echo "$BASE.zip"
