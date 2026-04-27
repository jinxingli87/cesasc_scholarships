"""One-off migration: promote the Lisa Lu Scholarship awardees for 2021-2025
from the manually curated text dumps under ``extracted/<year>/`` into the
per-year curated JSON files under ``web/data/curated/<year>/``.

The auto-extraction in earlier journals frequently misfiled Lisa Lu
recipients under ``cesasc`` (2021-2023) or ``jhj`` (2024-2025) because the
program-section regex couldn't always tell where the cinema/arts subsection
started. The user has since cleaned up the text dumps; this script bakes
those corrections into the curated JSON.

For each affected year we:
  * Remove any existing curated record whose ``name`` matches one of the
    Lisa Lu names below, regardless of its current ``program`` field
    (these are the misfiled entries).
  * Add a fresh ``lisa-lu`` record with name, Chinese name (where
    available), level, affiliation, bio, and ``needsReview: true`` so the
    yellow review badge stays until a human signs off.
  * Re-sort the file by ``(program, name)`` for deterministic diffs.

Re-run ``scripts/merge_data.py`` afterwards to refresh
``web/data/awardees.json``.

The records below were transcribed verbatim from
``extracted/<year>/lisa-lu-awardees.txt``. A small number of fields are
ambiguous in the source (e.g. an OCR collision around Marcus Quinn or a
school-name swap in Yiwei Lu's level vs. bio); we keep what the text says
and flag for human review.
"""
from __future__ import annotations

import json
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
CUR = ROOT / "web/data/curated"

# Records to write for each year. Each record below describes ONE Lisa Lu
# awardee. Set ``needsReview`` true so the badge persists until verified.
LISA_LU: dict[int, list[dict]] = {
    2021: [
        {
            "name": "Niuyue Zhang",
            "nameZh": "张纽约",
            "level": "M.F.A. Candidate",
            "affiliation": "Cinematic Arts, University of Southern California",
            "bio": (
                "Graduated from Duke University with a BA in International "
                "Comparative Studies and History. She is currently an MFA "
                "candidate at USC School of Cinematic Arts. As a director "
                "and producer, she brings her films to more than 30 "
                "international film festivals such as Flicker Rhode Island "
                "International Film Festival, Canada Shorts, and SCAD "
                "Savannah Film Festival. The recent documentary short she "
                "produced \"Unfinished Lives\" (2020) is a gold medalist in "
                "the 47th Student Academy Awards. She is currently working "
                "on her thesis film \"Mother in the Mist\" (2021), which is "
                "a touching drama about a rural Chinese mother who tries to "
                "reunite with her baby in COVID-hit Wuhan."
            ),
        },
        {
            "name": "Maggie Ding",
            "nameZh": "丁慕淇",
            "level": "Student",
            "affiliation": "Film and TV Conservatory, Orange County School of the Arts",
            "bio": (
                "Maggie has made five short films that have been selected "
                "into 38 film festivals. Her short documentary Left Behind "
                "has been selected into two Academy Awards qualifying film "
                "festivals and will be screened at the American Pavilion "
                "Emerging Filmmaker Showcase at the Cannes Film Festival."
            ),
        },
        {
            "name": "Yiwei Lu",
            "nameZh": "陆祎玮",
            "level": "Master of Visual Anthropology",
            "affiliation": "University of California, Los Angeles",
            "bio": (
                "Yiwei Lu currently works as an independent art curator and "
                "magazine columnist in Los Angeles while studying for her "
                "master's degree in visual anthropology at University of "
                "Southern California. She founded Yiwei Gallery after "
                "graduating from Loyola Marymount University to promote "
                "Chinese artists in the U.S."
            ),
        },
    ],
    2022: [
        {
            "name": "Jiawen Han",
            "nameZh": "韩嘉文",
            "level": "M.F.A. Candidate",
            "affiliation": "UCLA School of Theater, Film, and Television",
            "bio": (
                "Jiawen Han is an award-winning director who is currently "
                "completing her MFA in Directing at the prestigious UCLA "
                "graduate film school. She is a passionate female storyteller "
                "who has nuanced observations of mundane life and gentle "
                "commentary on family stories. Her goal as a filmmaker is to "
                "bring awareness to unaddressed social issues through her "
                "films; to connect and inspire the audience to self-reflection "
                "and realization; to make this world a better place."
            ),
        },
    ],
    2023: [
        {
            "name": "Zhongyu Wang",
            "nameZh": "王中钰",
            "alias": "Robin",
            "level": "M.F.A. Candidate",
            "affiliation": "School of Cinematic Arts, USC",
            "bio": (
                "Zhongyu (Robin) Wang is a Student Emmys-nominated film "
                "director and producer from the University of Southern "
                "California. Wang has brought his films to over a hundred "
                "international film festivals worldwide and is recognized for "
                "his coming-of-age Asian-themed dramas exploring the meaning "
                "of \"home\" and \"homelessness\" against the massive Asian "
                "diaspora."
            ),
        },
        {
            "name": "Jinsui Song",
            "nameZh": "宋金穗",
            "level": "M.F.A. Candidate",
            "affiliation": "School of Theater, Film, and Television, UCLA",
            "bio": (
                "Ms. Jinsui Song is a writer/director based in LA. She "
                "obtained her bachelor's degree in Screenwriting from Beijing "
                "Film Academy. Her graduate thesis Something Blue, supported "
                "by the Panavision New Filmmaker Program, is currently in "
                "post-production. Her film endeavor is to explore the lives "
                "of Asian/Asian-American women and the many facets of their "
                "womanhood."
            ),
        },
        {
            "name": "Yaxing Lin",
            "nameZh": "林亚星",
            "level": "M.F.A. Candidate",
            "affiliation": "Film and TV Production, USC",
            "bio": (
                "Yaxing Lin, a director and producer, studies Film and TV "
                "Production at USC. Her short films, which focus on "
                "underrepresented communities and issues, have been "
                "recognized at prestigious events such as the DGA Student "
                "Awards and Outfest Film Festival. Yaxing's career goal is "
                "to create stories that espouse female aesthetics, "
                "perspectives, and values, specifically from the Asian "
                "female perspective. She aims to improve the representation "
                "of Asian women in the film industry and increase the Asian "
                "F-Rate."
            ),
        },
        {
            "name": "Xin Jiang",
            "nameZh": "姜欣",
            "level": "M.F.A. Candidate",
            "affiliation": "School of Cinema, San Francisco State University",
            "bio": (
                "Xin Jiang is a promising writer and director who is "
                "currently pursuing an MFA degree in Cinema at San Francisco "
                "State University. With previous experience in screenwriting, "
                "Xin is dedicated to showcasing Asian and Asian queer stories "
                "in his films. He advocates for his Chinese compatriots and "
                "calls for greater cohesion within the Asian American "
                "community."
            ),
        },
    ],
    2024: [
        # 2024 OCR injected mojibake (e.g. "Tian Jing Teh 456,") in place of
        # Chinese characters — we drop the trash but leave nameZh empty
        # because we can't reconstruct it without the original PDF.
        {
            "name": "Tian Jing Teh",
            "level": "Ph.D.",
            "affiliation": (
                "Modern East Asian Literatures, Cinema and Migratory Culture, "
                "University of Southern California"
            ),
            "bio": (
                "She received her B.A. in Chinese Studies from Xiamen "
                "University, and received her M.A. in Comparative Literature "
                "and World Literature from Beijing Normal University. She "
                "specializes in modern East Asian literatures, cinema and "
                "migratory culture, and is an award-winning published poet, "
                "a digital poetry journal founder and editor-in-chief as well "
                "as a final judge for the Flower Trail Literary Award."
            ),
        },
        {
            "name": "Yejia Sun",
            "level": "M.F.A.",
            "affiliation": "Theatre, Columbia University",
            "bio": (
                "Yejia received her BFA Film and Media Studies from "
                "Communication University of China, and received the Diploma "
                "in Screenwriting from Beijing Film Academy. She is a "
                "dramaturg, filmmaker, and writer. Her dramaturgical works "
                "are performed at National Sawdust, Chain Theater, Under "
                "St. Marks Theater, and Frederick Loewe Theatre. Her "
                "playwriting work was featured in the New Play Festival of "
                "Cellunova at Theaterlab. She is now in a Student-Artist-"
                "Residency at Movement Lab."
            ),
        },
        {
            "name": "Lenti Liang",
            "level": "M.F.A.",
            "affiliation": (
                "Film & TV Production, University of Southern California"
            ),
            "bio": (
                "Lenti received her Bachelor of Arts in Visual Arts Media "
                "from University of California, San Diego. As the Director/"
                "Producer/Editor/Writer, she has been involved in the "
                "production of a number of short films and commercials."
            ),
        },
        {
            "name": "Alex Jiang",
            "level": "M.F.A.",
            "affiliation": "Film, Tisch School of the Arts, New York University",
            "bio": (
                "Alex completed her BFA Film and Television Production degree "
                "at University of Southern California, School of Cinematic "
                "Arts. Her passion lies in writing, directing, and producing, "
                "and her short films have won multiple international awards. "
                "She embraces her identity as a female Asian filmmaker and "
                "wishes to make her voice seen and heard."
            ),
        },
    ],
    2025: [
        {
            "name": "Chunyan Zhang",
            "nameZh": "張春燕",
            "alias": "Zoe",
            "level": "Master of Arts",
            "affiliation": (
                "East Asian Area Studies, University of Southern California"
            ),
            "bio": (
                "She graduated from the University of Rochester with double "
                "degrees in Anthropology and Studio Arts. Zoe's research "
                "focuses on how ordinary people experience state effects "
                "through their personal bodies and minds. Subfields that she "
                "has worked with include critical tourism studies, the "
                "revival of popular religions and folklore performances in "
                "China and Japan, and state management of cultural heritages. "
                "Her interdisciplinary practice enables her to express her "
                "sociocultural imagination through academic papers, "
                "photographs, documentaries, sculptures, and installation "
                "arts."
            ),
        },
        {
            "name": "Jiaqi Liu",
            "level": "M.F.A.",
            "affiliation": "School of the Art Institute of Chicago",
            "bio": (
                "Jiaqi Liu is a concept-driven, project-based artist. Her "
                "works have been showcased internationally, including at the "
                "Metropolitan Museum of Arts (US), Brooklyn Bridge Park (US), "
                "AMC Empire Theatre (US), Microscope Gallery (US), Czong "
                "Institute for Contemporary Art (KR), Jupiter Art Museum "
                "(CN), Galerie KUB (DE), and on large public screens in "
                "Denver (US), Kalamata (GR), and Rethymno (GR). Previously, "
                "she received a Dual-MS in Computer and Information Science "
                "from Cornell University and a BFA from NYU Tisch School of "
                "the Arts."
            ),
        },
        {
            # Source line "Marcus Quinn Marcus" looks like an OCR doubling.
            # We keep the literal name and flag the record for review.
            "name": "Marcus Quinn",
            "level": "Senior",
            "affiliation": "Tisch School of the Arts, New York University",
            "bio": (
                "Marcus is a French-American and award-winning filmmaker from "
                "Paris. He's a senior at New York University Tisch School of "
                "the Arts, majoring in film & television. His films have "
                "screened at the Yale Student Film Festival, New York Shorts "
                "International Film Festival, and NYU's New Visions and "
                "Voices Film Festival. As the writer, director, and editor "
                "of The Lion of Teranga, coupled with his diverse background "
                "and passion for sports, he's committed to telling a wholly "
                "authentic story about the intersection between friendship, "
                "sports, and abuse."
            ),
        },
    ],
}


def main() -> int:
    for year, lisa_lu_records in LISA_LU.items():
        path = CUR / str(year) / "awardees.json"
        existing = json.loads(path.read_text())

        names_taken_by_lisa_lu = {r["name"] for r in lisa_lu_records}
        kept = [
            r for r in existing
            if not (
                r["name"] in names_taken_by_lisa_lu
                and r["program"] in {"cesasc", "jhj", "lisa-lu"}
            )
        ]

        new_records = [
            {
                "program": "lisa-lu",
                "year": year,
                **rec,
                "source": f"extracted/{year}/lisa-lu-awardees.txt",
                "needsReview": True,
            }
            for rec in lisa_lu_records
        ]

        merged = kept + new_records
        merged.sort(key=lambda r: (r["program"], r["name"]))
        path.write_text(json.dumps(merged, indent=2, ensure_ascii=False))

        before = len(existing)
        after = len(merged)
        added = len(new_records)
        removed = before - len(kept)
        print(
            f"  {path}: before={before} removed={removed} added={added} "
            f"after={after}"
        )
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
