#!/usr/bin/env python3
"""リポジトリ内の Markdown を走査して manifest.json を生成する。

Webビューア(index.html) が読み込むファイル一覧を作る。
ローカルでは preview.bat 経由、ホスティングでは GitHub Actions から実行される。
"""
import json
import os
import re
import datetime

# tools/ の親をリポジトリルートとみなす
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))

# 走査から除外するディレクトリ
EXCLUDE_DIRS = {
    ".git", ".github", "temp", "tmp", ".venv", "venv",
    "node_modules", "assets", "tools", "__pycache__",
}

H1_RE = re.compile(r"^#\s+(.+?)\s*$")
DOC_ORDER = {
    "MDA": 10,
    "GameFlow": 20,
    "SDTGameMotivation": 30,
}
DOC_FILE_ORDER = {
    "translation.md": 10,
    "summary.md": 20,
    "explanation.md": 30,
}


def title_of(path: str) -> str:
    """先頭の H1 見出しをタイトルにする。無ければファイル名。"""
    try:
        with open(path, encoding="utf-8-sig") as f:
            for line in f:
                m = H1_RE.match(line.strip())
                if m:
                    return m.group(1).strip()
    except OSError:
        pass
    return os.path.splitext(os.path.basename(path))[0]


def collect() -> list[dict]:
    files: list[dict] = []
    for dirpath, dirnames, filenames in os.walk(ROOT):
        # 除外ディレクトリ・隠しディレクトリを枝刈り
        dirnames[:] = [
            d for d in dirnames
            if d not in EXCLUDE_DIRS and not d.startswith(".")
        ]
        for fn in filenames:
            if fn.lower().endswith(".md"):
                full = os.path.join(dirpath, fn)
                rel = os.path.relpath(full, ROOT).replace("\\", "/")
                files.append({"path": rel, "title": title_of(full)})

    files.sort(key=sort_key)
    return files


def sort_key(item: dict) -> tuple:
    path = item["path"]
    lower = path.lower()
    if lower == "readme.md":
        return (0, "", 0, path)
    if lower == "docs/00_workflow.md":
        return (1, "", 0, path)

    parts = path.split("/")
    if len(parts) >= 3 and parts[0] == "docs":
        doc = parts[1]
        filename = parts[-1]
        return (
            2,
            DOC_ORDER.get(doc, 1000),
            doc.lower(),
            DOC_FILE_ORDER.get(filename, 1000),
            filename.lower(),
            path,
        )

    return (3, path)


def main() -> None:
    files = collect()
    manifest = {
        "generated": datetime.datetime.now().isoformat(timespec="seconds"),
        "files": files,
    }
    out = os.path.join(ROOT, "manifest.json")
    with open(out, "w", encoding="utf-8") as f:
        json.dump(manifest, f, ensure_ascii=False, indent=2)
    print(f"Wrote {out} ({len(files)} markdown files)")
    for item in files:
        print(f"  - {item['path']}")


if __name__ == "__main__":
    main()
