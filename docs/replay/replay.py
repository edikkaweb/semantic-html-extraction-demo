"""Offline cross-checks for the pinned synthetic corpus. See README.md."""
import argparse
import hashlib
import io
import json
from importlib.metadata import version
from pathlib import Path
from xml.etree import ElementTree as ET
from zipfile import ZipFile

import justext
from lxml.html import fromstring
import trafilatura

HERE = Path(__file__).resolve().parent
BASE = "semantic-html-extraction-v1.2.1"
SHA = "34e823e1cb395c50ae6cf87ed56fac75c80aee8dfe2d273aede87893d1199fbe"
OPTIONS = dict(include_comments=False, include_links=True, include_tables=True,
               no_fallback=False, favor_precision=False, favor_recall=False)
SUFFIX = {"fr": " Ce texte est un cas fictif", "en": " We do not use any real cases"}


def require(ok, message):
    if not ok:
        raise ValueError(message)


def headers(xml, labels):
    # A caption marked role=head is not a column label.
    for row in ET.fromstring(xml).iter("row"):
        if [c.text for c in row] == labels:
            return sum(c.get("role") == "head" for c in row)
    raise ValueError("Missing or reordered column labels")


def table_control(html, old):
    a, b = html
    require("<thead>" in b and "<th " not in b, "Unexpected B markup")
    # Keep the cells and caption, move the first row into the existing tbody.
    c = b.replace("<thead>", "<tbody>").replace("</thead><tbody>", "")
    require(c.count("<tbody>") == c.count("</tbody>") == 1, "Invalid control")
    labels = [td.text for td in fromstring(b).findall(".//thead/tr/td")]
    require(len(labels) == 4, "Expected four labels")
    xml = [trafilatura.extract(h, output_format="xml", **OPTIONS) for h in (a, b, c)]
    return dict(archive_B_heads=headers(old, labels),
                replay_B_heads=headers(xml[1], labels),
                replay_B_without_thead_heads=headers(xml[2], labels),
                replay_A_B_xml_equal=xml[0] == xml[1])


def justext_control(html, lang):
    stop = justext.get_stoplist({"fr": "French", "en": "English"}[lang])
    original = justext.justext(html, stop)
    longest = max(map(len, original))
    if 'class="case-caveat"' not in html:
        return longest, all(p.is_boilerplate for p in original), None
    # In these four cases the claim immediately precedes the caveat.
    claim, caveat = (p.text for p in original[4:6])
    require("42" in claim and "200" in claim and len(caveat) > 80, "Changed fixture")
    trials = {}
    for length, period in ((200, ""), (201, ".")):
        modified = html.replace("</p><h2>", SUFFIX[lang] + period + "</p><h2>", 1)
        pars = justext.justext(modified, stop)
        lead = pars[2]
        require(len(lead) == length and lead.stopwords_density(stop) >= 0.32,
                "Unexpected length or stopword density")
        text = "\n".join(p.text for p in pars if not p.is_boilerplate)
        trials[str(length)] = dict(initial=lead.cf_class, chars=len(text),
                                  claim=claim in text, caveat=caveat in text)
    return longest, all(p.is_boilerplate for p in original), trials


def controls(z, cases):
    result = {"versions": {x: version(x) for x in ("trafilatura", "jusText", "lxml")}}
    for lang in ("fr", "en"):
        docs = {}
        for case in cases:
            if case["language"] == lang:
                key = case["id"]
                source = z.read(f"{BASE}/fixtures/{key}.html")
                require(hashlib.sha256(source).hexdigest() == case["html_sha256"], key)
                docs[key] = source.decode("utf-8")
        old = json.loads(z.read(f"{BASE}/outputs/table-{lang}-2.json"))["trafilatura"]
        require(old["version"] == "2.2.0", "Unexpected archived version")
        table = table_control([docs[f"table-{lang}-{i}"] for i in (1, 2)], old["xml"])
        trials = [justext_control(h, lang) for h in docs.values()]
        a, b = [t for _, _, t in trials if t]
        require(a == b, "Caveat variants differ, report separately")
        result[lang] = dict(table=table, original_count=len(trials),
                            justext_empty=sum(empty for _, empty, _ in trials),
                            longest_block=max(m for m, _, _ in trials),
                            caveat_A_and_B=a)
    return result


def compare(archive, replay):
    old = {c["id"]: c for c in archive["cases"]}
    new = {c["id"]: c for c in replay["cases"]}
    require(len(old) == len(replay["cases"]) == 12 and old.keys() == new.keys(), "Case IDs")
    tools = archive["tool_versions"]
    require(len(tools) == 7 and tools.keys() == replay["tool_versions"].keys(), "Tool IDs")
    counts, changes = {}, []
    for name in tools:
        tool = name.replace("@mozilla/", "")
        same = empty = 0
        for key in sorted(old):
            require(old[key]["html_sha256"] == new[key]["html_sha256"], key)
            a, b = (s[key]["evaluation"]["relation"][tool] for s in (old, new))
            empty += a["status"] == b["status"] == "no_output"
            diff = {k: [a.get(k), b.get(k)] for k in sorted(a.keys() | b.keys())
                    if k not in ("evidence", "output_sha256") and a.get(k) != b.get(k)}
            if diff:
                changes.append(dict(id=key, tool=tool, fields=diff))
            else:
                same += 1
        counts[tool] = dict(archive=tools[name], replay=replay["tool_versions"][name],
                            same=same, both_empty=empty)
    return dict(documents=len(old), comparisons=len(old) * len(tools), by_tool=counts,
                identical_verdicts=sum(t["same"] for t in counts.values()), changes=changes,
                repeated_run_identical=replay["determinism_control"]["passed"])


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--zip", type=Path, default=HERE.parents[1] / "originals" / (BASE + ".zip"))
    parser.add_argument("--suite", type=Path, help="results.json from the archive runner")
    parser.add_argument("--check", action="store_true", help="compare with recorded controls")
    args = parser.parse_args()
    data = args.zip.read_bytes()
    require(hashlib.sha256(data).hexdigest() == SHA, "ZIP SHA-256 mismatch")
    with ZipFile(io.BytesIO(data)) as z:
        archive = json.loads(z.read(BASE + "/results.json"))
        report = {"zip_sha256": SHA, "controls": controls(z, archive["cases"])}
    if args.suite:
        report["suite"] = compare(archive, json.loads(args.suite.read_text(encoding="utf-8")))
    print(json.dumps(report, ensure_ascii=False, indent=2))
    if args.check:
        expected = json.loads((HERE / "evidence.json").read_text(encoding="utf-8"))
        if any(value != expected[key] for key, value in report.items()):
            raise SystemExit("Replay differs from evidence.json")


if __name__ == "__main__":
    main()
