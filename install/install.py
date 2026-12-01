"""Preview, install or remove the published Markdown rule. Standard library only."""

import argparse
import codecs
import os
from pathlib import Path
import re
import stat
import sys
import tempfile


def load_rule():
    directory = Path(__file__).resolve().parents[1] / "rule"
    source, = directory.glob("*.md")
    lines = source.read_text(encoding="utf-8-sig").strip("\n").split("\n")
    if not (lines[0].startswith("<!-- ") and lines[-1].endswith(" -->")):
        raise ValueError("Expected a marked Markdown block in rule/.")
    return lines


def read_target(path):
    if path.is_symlink() or (path.exists() and not path.is_file()):
        raise ValueError(f"Expected a regular instruction file at {path}.")
    return path.read_bytes() if path.exists() else None


def change(original, lines, remove):
    data = original or b""
    bom = codecs.BOM_UTF8 if data.startswith(codecs.BOM_UTF8) else b""
    text = data[len(bom):].decode("utf-8")
    if "\x00" in text:
        raise ValueError("Expected UTF-8 Markdown. Convert the file first.")
    marks = [text.count(line) for line in (lines[0], lines[-1])]
    if marks == [0, 0]:
        if remove:
            return original, "absent"
        newline = re.search(r"\r?\n", text)
        eol = newline.group() if newline else "\n"
        # An existing zero-byte file gets a block without a final newline.
        # That lets undo distinguish it from a file created by this installer.
        boundary = "" if original == b"" else eol
        updated = eol.join(lines) + boundary + text
        return bom + updated.encode("utf-8"), "add" if original is not None else "create"

    pattern = r"^" + r"\r?\n".join(map(re.escape, lines)) + r"(?:\r?\n|\Z)"
    block = re.search(pattern, text, flags=re.MULTILINE)
    if marks != [1, 1] or not block:
        raise ValueError("The marked block was edited or its markers conflict. Compare it with rule/ first.")
    if not remove:
        return original, "already installed"
    remainder = bom + (text[:block.start()] + text[block.end():]).encode("utf-8")
    if not remainder and block.group().endswith("\n"):
        return None, "delete rule-only file"
    return remainder, "remove block"


def targets(target, project):
    home = Path.home()
    if project and not project.is_dir():
        raise ValueError(f"Project directory does not exist: {project}")
    if target in ("claude", "both"):
        folder = project or Path(os.environ.get("CLAUDE_CONFIG_DIR") or home / ".claude")
        yield folder.absolute() / "CLAUDE.md"
    if target in ("codex", "both"):
        folder = project or Path(os.environ.get("CODEX_HOME") or home / ".codex")
        yield folder.absolute() / "AGENTS.md"


def write_change(path, original, updated):
    path.parent.mkdir(parents=True, exist_ok=True)
    if read_target(path) != original:
        raise ValueError(f"File changed after preview. Run the command again: {path}")
    if updated is None:
        path.unlink()
        return
    with tempfile.NamedTemporaryFile(dir=path.parent, delete=False) as stream:
        tmp = Path(stream.name)
    try:
        tmp.write_bytes(updated)
        if original is not None:
            tmp.chmod(stat.S_IMODE(path.stat().st_mode))
        os.replace(tmp, path)
    finally:
        if tmp.exists():
            tmp.unlink()


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--target", choices=("claude", "codex", "both"), required=True)
    parser.add_argument("--project", type=Path, help="existing project directory (default: user scope)")
    parser.add_argument("--remove", action="store_true", help="undo installation")
    parser.add_argument("--apply", action="store_true", help="write the previewed change")
    args = parser.parse_args()
    lines = load_rule()
    changes = []
    for path in targets(args.target, args.project):
        original = read_target(path)
        updated, action = change(original, lines, args.remove)
        if path.name == "AGENTS.md" and not args.remove:
            override = path.with_name("AGENTS.override.md")
            if override.is_file() and override.read_bytes().strip():
                raise ValueError(f"Codex loads {override} first. Copy the rule there manually.")
            if len(updated) > 32768:
                raise ValueError(f"{path} would exceed the default Codex 32 KiB budget.")
        print(f"{action}: {path}")
        if args.project and path.name == "CLAUDE.md" and action == "create" and path.with_name("AGENTS.md").is_file():
            print("Claude Code's default discovery loads the new CLAUDE.md in place of this project's AGENTS.md. "
                  "If Claude already reads AGENTS.md, use --target codex with the same project to add the rule "
                  "there for both agents. Check active files with /memory in Claude.")
        if updated != original:
            changes.append((path, original, updated))
    if changes:
        print("\n" + "\n".join(lines))
        if args.apply:
            for item in changes:
                write_change(*item)
            print("\nApplied.")
        else:
            print("\nPreview only. Repeat with --apply to write.")


if __name__ == "__main__":
    try:
        main()
    except (OSError, ValueError) as error:
        sys.exit(f"Installer: {error}")
