#!/usr/bin/env python3
"""Scan Python3/ and SQL/ directories, deduplicate problems, write assets/data/stats.json,
and update the statistics markers in README.md."""

import json
import os
import re
from datetime import datetime, timezone

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
STATS_PATH = os.path.join(ROOT, "assets", "data", "stats.json")
README_PATH = os.path.join(ROOT, "README.md")


def parse_problem_filename(filename: str):
    match = re.match(r"^(\d+|Q\d+)\.\s*(.+)\.[^.]+$", filename, re.IGNORECASE)
    if match:
        return match.group(1).upper(), match.group(2).strip()
    base = os.path.splitext(filename)[0].strip()
    return None, base


def collect_stats():
    breakdown = {
        "Python3": {"Easy": 0, "Medium": 0, "Hard": 0},
        "SQL": {"Easy": 0, "Medium": 0, "Hard": 0},
    }
    problems = []
    seen_per_lang = set()

    for lang in ("Python3", "SQL"):
        ext = ".py" if lang == "Python3" else ".sql"
        for diff in ("Easy", "Medium", "Hard"):
            folder = os.path.join(ROOT, lang, diff)
            if not os.path.isdir(folder):
                continue
            for fname in sorted(os.listdir(folder)):
                fpath = os.path.join(folder, fname)
                if not os.path.isfile(fpath):
                    continue
                if not fname.lower().endswith(ext):
                    continue
                pid, title = parse_problem_filename(fname)
                dedup_key = (lang, pid if pid else title.lower())
                if dedup_key in seen_per_lang:
                    continue
                seen_per_lang.add(dedup_key)
                breakdown[lang][diff] += 1
                problems.append(
                    {
                        "id": pid or "",
                        "title": title,
                        "language": lang,
                        "difficulty": diff,
                        "path": f"{lang}/{diff}/{fname}",
                    }
                )

    py_total = sum(breakdown["Python3"].values())
    sql_total = sum(breakdown["SQL"].values())
    easy_total = breakdown["Python3"]["Easy"] + breakdown["SQL"]["Easy"]
    med_total = breakdown["Python3"]["Medium"] + breakdown["SQL"]["Medium"]
    hard_total = breakdown["Python3"]["Hard"] + breakdown["SQL"]["Hard"]
    grand_total = easy_total + med_total + hard_total

    def pct(val):
        return round((val / grand_total) * 100, 1) if grand_total else 0.0

    return {
        "generatedAt": datetime.now(timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ"),
        "python3": breakdown["Python3"],
        "sql": breakdown["SQL"],
        "totals": {
            "python3": py_total,
            "sql": sql_total,
            "easy": easy_total,
            "medium": med_total,
            "hard": hard_total,
            "all": grand_total,
        },
        "percentages": {
            "easy": pct(easy_total),
            "medium": pct(med_total),
            "hard": pct(hard_total),
        },
        "problems": problems,
    }


def make_bar(count: int, total: int, width: int = 44) -> str:
    if total == 0:
        return "░" * width
    filled = round((count / total) * width)
    return "█" * filled + "░" * (width - filled)


def update_readme(stats: dict):
    if not os.path.isfile(README_PATH):
        return
    with open(README_PATH, "r", encoding="utf-8") as fh:
        content = fh.read()

    t = stats["totals"]
    p = stats["percentages"]
    py = stats["python3"]
    sq = stats["sql"]

    stats_block = f"""<!-- STATS:START -->
> 📌 **Accurate Live Breakdown of Solutions in this Repository** *(Auto-verified from repository files)*

<div align="center">

| Difficulty Level | Python3 🐍 | SQL 🗄️ | Combined Solved ⭐ | Distribution 📈 | Status |
| :--- | :---: | :---: | :---: | :---: | :---: |
| <img src="https://img.shields.io/badge/Easy-00B8A3?style=for-the-badge&logoColor=white" height="24"/> | **{py['Easy']}** | **{sq['Easy']}** | **{t['easy']}** | `{p['easy']}%` | 🟢 Mastered |
| <img src="https://img.shields.io/badge/Medium-FFC01E?style=for-the-badge&logoColor=black" height="24"/> | **{py['Medium']}** | **{sq['Medium']}** | **{t['medium']}** | `{p['medium']}%` | 🟡 Active Grind |
| <img src="https://img.shields.io/badge/Hard-FF375F?style=for-the-badge&logoColor=white" height="24"/> | **{py['Hard']}** | **{sq['Hard']}** | **{t['hard']}** | `{p['hard']}%` | 🔴 Leveling Up |
| 🏆 **Total Problems Solved** | **{t['python3']}** | **{t['sql']}** | **{t['all']}** | **100%** | 🚀 **Continuous Growth** |

</div>

<br/>

### 🎯 Visual Progress Breakdown

```text
🟢 Easy    [{make_bar(t['easy'], t['all'])}] {t['easy']:>3} / {t['all']} ({p['easy']:>4.1f}%)
🟡 Medium  [{make_bar(t['medium'], t['all'])}] {t['medium']:>3} / {t['all']} ({p['medium']:>4.1f}%)
🔴 Hard    [{make_bar(t['hard'], t['all'])}] {t['hard']:>3} / {t['all']} ({p['hard']:>4.1f}%)
```
<!-- STATS:END -->"""

    if "<!-- STATS:START -->" in content and "<!-- STATS:END -->" in content:
        content = re.sub(
            r"<!-- STATS:START -->.*?<!-- STATS:END -->",
            stats_block,
            content,
            flags=re.DOTALL,
        )

    # Also keep total badge & folder counts in sync if markers exist
    content = re.sub(
        r"Total%20Solved-\d+-success",
        f"Total%20Solved-{t['all']}-success",
        content,
    )

    with open(README_PATH, "w", encoding="utf-8") as fh:
        fh.write(content)


def main():
    stats = collect_stats()
    os.makedirs(os.path.dirname(STATS_PATH), exist_ok=True)
    with open(STATS_PATH, "w", encoding="utf-8") as fh:
        json.dump(stats, fh, indent=2)
    update_readme(stats)
    print(f"Updated stats.json: {stats['totals']}")


if __name__ == "__main__":
    main()
