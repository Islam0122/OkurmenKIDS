"""«Рейтинг учеников» for the student cabinet.

Not a second XP system: every number comes from `apps.leaderboard.services`
(the same rankings, the same rules, the same tie handling and privacy flag as
the public leaderboard). This module only adds what the public board cannot
know — *which row is the signed-in student's own* — so the cabinet can show
«my place», the gap to the next place and the student's group ranking.

Privacy: the payload is the public whitelist (public name / initials, opaque
keys, group and course names, XP). A student who asked not to be listed is
shown to everyone else as «hidden», but still sees their own place.
"""
from __future__ import annotations

from apps.academy.services.public_schedule import public_key
from apps.leaderboard import services as board

TOP_SIZE = 10


def _slim(row: dict) -> dict:
    return {key: row[key] for key in ("key", "rank", "name", "initials", "hidden", "xp", "change")}


def overview(student, *, period) -> dict:
    data = board.rankings(period)
    rows = data["students"]
    my_key = public_key("student", student.pk)
    index = next((i for i, row in enumerate(rows) if row["key"] == my_key), None)

    me = None
    if index is not None:
        row = rows[index]
        # The nearest row above with a *better* place (equal XP shares a place).
        ahead = next((r for r in reversed(rows[:index]) if r["rank"] < row["rank"]), None)
        me = {
            **_slim(row),
            "breakdown": row["breakdown"],
            "xp_to_next_place": (ahead["xp"] - row["xp"]) if ahead else 0,
            "next_place_rank": ahead["rank"] if ahead else None,
        }

    group_key = me and rows[index]["group"] and rows[index]["group"]["key"]
    group_rows = [r for r in rows if group_key and r["group"] and r["group"]["key"] == group_key]
    group_me = None
    if me:
        for position, row in enumerate(group_rows):
            if row["key"] == my_key:
                better = [r for r in group_rows if r["xp"] > row["xp"]]
                group_me = {"rank": len(better) + 1, "of": len(group_rows)}
                break

    return {
        "period": data["period"],
        "previous_period": data["previous_period"],
        "generated_at": data["generated_at"],
        "participants": len(rows),
        "me": me,
        "top": [_slim(r) for r in rows[:TOP_SIZE]],
        "group": {
            "name": rows[index]["group"]["name"] if me and rows[index]["group"] else None,
            "me": group_me,
            "top": [_slim(r) for r in group_rows[:TOP_SIZE]],
        },
        "rules": board.rules(),
    }
