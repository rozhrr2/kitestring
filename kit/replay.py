"""Repeat one brief-writing request in fresh Claude Code chats and blind the replies."""

import argparse
from contextlib import contextmanager
import hashlib
import json
import os
from pathlib import Path
import random
import re
import shutil
import stat
import subprocess
import sys
import tempfile


BASELINE = "Give the model the goal and let it choose the approach."
FOLLOW_UP = "Write the prompt now with what you have. Put any open questions under it."
CONTROL_FILES = {".claude", ".codex", ".git", ".mcp.json", "claude.md", "claude.local.md", "agents.md", "agents.override.md"}
JUDGE = Path(__file__).with_name("judge.md")
PROFILE_ROOT = re.compile(r"(?:[a-z]:[/\\](?:Users|Documents and Settings)|/(?:Users|home))[/\\]", re.I)
WRITER_FOLDER = re.compile(r"[/\\]writer-[a-z0-9_]{8}\b", re.I)
PRIVACY_NOTE = ("Privacy edit by the replay kit: it replaced matching account names with "
                "[account name] and marked any omitted local-path lines with [local path omitted]. "
                "The original text is in private/.")


def read_text(path):
    text = path.read_text(encoding="utf-8-sig")
    if not text.strip():
        raise ValueError(f"Empty text file: {path}")
    return text


def write_json(path, data):
    # Promote only complete replies. A failed write leaves the previous result usable.
    with tempfile.NamedTemporaryFile(mode="w", encoding="utf-8", dir=path.parent, delete=False) as stream:
        tmp = Path(stream.name)
        try:
            json.dump(data, stream, indent=2, ensure_ascii=False)
            stream.write("\n")
        except BaseException:
            stream.close()
            tmp.unlink()
            raise
    try:
        os.replace(tmp, path)
    finally:
        if tmp.exists():
            tmp.unlink()


def check_attachment(path):
    mode = path.lstat()
    reparse = getattr(mode, "st_file_attributes", 0) & stat.FILE_ATTRIBUTE_REPARSE_POINT
    if path.name.lower() in CONTROL_FILES or path.is_symlink() or reparse:
        raise ValueError(f"Remove instruction files, agent settings and links from the input snapshot: {path}")


def copy_attachment(path, parent):
    check_attachment(path)
    target = parent / path.name
    if target.exists():
        raise ValueError(f"Two attachments have the same name: {path.name}")
    if path.is_dir():
        target.mkdir()
        for child in path.iterdir():
            copy_attachment(child, target)
    elif path.is_file():
        shutil.copyfile(path, target)
    else:
        raise ValueError(f"Expected a regular source file: {path}")


def fingerprint(folder):
    digest = hashlib.sha256()
    for path in sorted(folder.rglob("*")):
        # An older version may have frozen settings that now need to be excluded.
        check_attachment(path)
        if path.is_file():
            digest.update(path.relative_to(folder).as_posix().encode("utf-8") + b"\0")
            file_hash = hashlib.sha256()
            with path.open("rb") as stream:
                for chunk in iter(lambda: stream.read(1024 * 1024), b""):
                    file_hash.update(chunk)
            digest.update(file_hash.digest())
    return digest.hexdigest()


def prepare(args):
    destination = args.trial.resolve()
    if destination.exists():
        raise ValueError(f"Choose a new output directory: {destination}")
    if args.runs < 1:
        raise ValueError("--runs must be at least 1.")
    for path in args.attach:
        if path.resolve() == destination or path.resolve() in destination.parents:
            raise ValueError("Put the trial outside the input snapshot.")
    request = read_text(args.request)
    rule_dir = Path(__file__).resolve().parents[1] / "rule"
    rule_source, = rule_dir.glob("*.md")
    published = "\n".join(read_text(rule_source).splitlines()[1:-1])
    candidates = [("plain", BASELINE), ("published", published)]
    for path in args.compare:
        candidates.append((path.name, read_text(path)))

    # No response, key or competing wording is ever copied into a writer's folder.
    destination.parent.mkdir(parents=True, exist_ok=True)
    with tempfile.TemporaryDirectory(dir=destination.parent) as scratch:
        trial = Path(scratch) / "trial"
        private = trial / "private"
        material = private / "material"
        files = material / "files"
        files.mkdir(parents=True)
        (private / "replies").mkdir()
        (material / "request.txt").write_bytes(request.encode("utf-8"))
        for path in args.attach:
            copy_attachment(path.absolute(), files)

        trials = []
        for index, (name, wording) in enumerate(candidates, 1):
            filename = f"wording-{index}.md"
            (material / filename).write_bytes(wording.encode("utf-8"))
            for repeat in range(1, args.runs + 1):
                trials.append(dict(wording=filename, name=name, repeat=repeat))
        rng = random.SystemRandom()
        rng.shuffle(trials)
        for number, item in enumerate(trials, 1):
            item["label"] = f"P{number}"
        rng.shuffle(trials)  # Execution order and order on the judge's page are independent.
        key = dict(model=args.model, effort=args.effort, review_questions=args.review_questions,
                   sha256=fingerprint(material), trials=trials)
        write_json(private / "key.json", key)
        trial.rename(destination)
    print(f"Prepared {len(trials)} fresh chats. No model calls made.\nNext: run the trial at {destination}")


def checked_key(private):
    key = json.loads((private / "key.json").read_text(encoding="utf-8"))
    if fingerprint(private / "material") != key["sha256"]:
        raise ValueError("The frozen request, inputs or wordings changed. Prepare a new trial.")
    return key


def call_writer(executable, cwd, key, prompt, resume=None):
    args = [executable, "-p", "--output-format", "json", "--model", key["model"],
            "--effort", key["effort"], "--setting-sources", "project",
            "--tools", "Read,Glob,Grep", "--allowedTools", "Read", "Glob", "Grep",
            "--strict-mcp-config", "--permission-mode", "default"]
    if resume:
        args.extend(["--resume", resume])
    elif not key["review_questions"]:
        args.append("--no-session-persistence")
    env = {k: v for k, v in os.environ.items()
           if k.upper() != "CLAUDECODE" and not k.upper().startswith("CLAUDE_CODE_")}
    result = subprocess.run(args, input=prompt.encode("utf-8"), cwd=cwd, env=env,
                            stdout=subprocess.PIPE, stderr=subprocess.PIPE, timeout=1200)
    if result.returncode:
        detail = result.stderr.decode("utf-8", "replace").strip() or result.stdout.decode("utf-8", "replace").strip()
        raise ValueError(f"Claude exited {result.returncode}: {detail[:1000]}")
    event = json.loads(result.stdout)
    if (event.get("subtype") != "success" or event.get("is_error") is not False
            or not isinstance(event.get("result"), str) or not event["result"].strip()):
        raise ValueError(f"Claude returned no successful reply ({event.get('subtype', 'unknown result')}).")
    return dict(reply=event["result"], session=event.get("session_id"),
                models=list(event.get("modelUsage") or {}), cost_usd=event.get("total_cost_usd"))


@contextmanager
def exclusive_run(private):
    lock = private / "run.lock"
    try:
        stream = lock.open("x", encoding="ascii")
    except FileExistsError:
        raise ValueError(f"Another run may be using this trial. Check before clearing {lock}.") from None
    with stream:
        stream.write(str(os.getpid()))
    try:
        yield
    finally:
        lock.unlink()


def run(args):
    private = args.trial.resolve() / "private"
    key = checked_key(private)
    material = private / "material"
    request = read_text(material / "request.txt")
    with exclusive_run(private):
        for item in key["trials"]:
            label = item["label"]
            output = private / "replies" / f"{label}.json"
            if output.exists():
                continue
            executable = shutil.which("claude.exe" if os.name == "nt" else "claude")
            if not executable:
                raise ValueError("Claude Code's executable must be on PATH. See docs/replay-kit.md.")
            print(f"Writing {label} ...", flush=True)
            with tempfile.TemporaryDirectory(prefix="writer-") as workspace:
                folder = Path(workspace)
                shutil.copytree(material / "files", folder, dirs_exist_ok=True)
                shutil.copyfile(material / item["wording"], folder / "CLAUDE.md")
                first = call_writer(executable, folder, key, request)
                reply = dict(first=first)
                if key["review_questions"]:
                    print(first["reply"])
                    answer = input("Only questions and no brief? Send the fixed follow-up? [y/N] ")
                    if answer.strip().lower() in ("y", "yes"):
                        if not first["session"]:
                            raise ValueError("The writer returned no session ID for a follow-up.")
                        reply["follow_up"] = call_writer(executable, folder, key, FOLLOW_UP, first["session"])
                write_json(output, reply)
        pack(args)


def privacy_filters(texts):
    homes = {str(Path.home()), os.environ.get("USERPROFILE", ""), os.environ.get("HOME", "")}
    names = {os.environ.get("USERNAME", ""), os.environ.get("USER", "")}
    for home in homes:
        names.add(re.split(r"[/\\]", home.rstrip("/\\"))[-1])
    # A moved trial may mention a different account. A profile path in one
    # reply can identify a name that appeared by itself in another reply.
    for text in texts:
        for root in PROFILE_ROOT.finditer(text):
            account = re.match(r'([^/\\\r\n<>:"|?*]+)[/\\]', text[root.end():])
            if account:
                names.add(account[1])
    aliases = sorted(filter(None, names), key=len, reverse=True)
    name_pattern = re.compile(r"(?<!\w)(?:" + "|".join(map(re.escape, aliases)) + r")(?!\w)", re.I) if aliases else None
    home_paths = {home.replace("\\", "/").rstrip("/").casefold() for home in homes} - {""}
    return name_pattern, home_paths


def judge_text(text, name_pattern, home_paths):
    lines = []
    for line in text.splitlines(keepends=True):
        normalized = line.replace("\\", "/").casefold()
        if PROFILE_ROOT.search(line) or WRITER_FOLDER.search(line) or any(home in normalized for home in home_paths):
            # Paths can contain spaces. Guessing their endpoint can expose a folder.
            line = "[local path omitted]" + line[len(line.rstrip("\r\n")):]
        elif name_pattern:
            line = name_pattern.sub("[account name]", line)
        lines.append(line)
    edited = "".join(lines)
    return PRIVACY_NOTE + "\n\n" + edited if edited != text else text


def pack(args):
    root = args.trial.resolve()
    private = root / "private"
    key = checked_key(private)
    material = private / "material"
    request = read_text(material / "request.txt")
    entries = [("Original request", request)]
    for item in sorted(key["trials"], key=lambda entry: int(entry["label"][1:])):
        label = item["label"]
        path = private / "replies" / f"{label}.json"
        if not path.is_file():
            raise ValueError(f"Missing {label}. Run the trial to finish before ranking.")
        record = json.loads(path.read_text(encoding="utf-8"))
        reply = record.get("follow_up", record["first"])["reply"]
        if not reply.strip():
            raise ValueError(f"Empty reply for {label}.")
        entries.append((f"Reply {label}", reply))
    destination = root / "judge"
    instructions = read_text(JUDGE).rstrip()

    def render(entries):
        sections = [instructions] + [f"## {heading}\n\n{body}" for heading, body in entries]
        return ("\n\n---\n\n".join(sections) + "\n").encode("utf-8")

    filters = privacy_filters(body for _, body in entries)
    page = render((heading, judge_text(body, *filters)) for heading, body in entries)
    original = render(entries)
    if page != original:
        print("Found a possible account name or local path in the source text. Keep older copies private.")
    if destination.exists():
        pack_file = destination / "pack.md"
        files = destination / "files"
        existing = pack_file.read_bytes() if pack_file.is_file() else None
        if (existing not in (original, page) or not files.is_dir()
                or fingerprint(files) != fingerprint(material / "files")):
            raise ValueError("The existing judge folder differs. Move it aside and repeat pack.")
        if existing != page:
            with tempfile.TemporaryDirectory(dir=root) as scratch:
                updated = Path(scratch) / "pack.md"
                updated.write_bytes(page)
                os.replace(updated, pack_file)
    else:
        with tempfile.TemporaryDirectory(dir=root) as scratch:
            staged = Path(scratch) / "judge"
            shutil.copytree(material / "files", staged / "files")
            (staged / "pack.md").write_bytes(page)
            staged.rename(destination)
    if page != original:
        print("Check the privacy edits marked in pack.md before sharing.")
    print(f"Give each judge only {destination}. Open private/key.json after ranking.")


def main(argv=None):
    parser = argparse.ArgumentParser(description=__doc__)
    commands = parser.add_subparsers(dest="command", required=True)
    prep = commands.add_parser("prepare", help="freeze inputs and randomize labels offline")
    prep.add_argument("trial", type=Path, help="new output folder")
    prep.add_argument("--request", type=Path, required=True)
    prep.add_argument("--model", required=True, help="one Claude model or alias for every chat")
    prep.add_argument("--effort", default="high")
    prep.add_argument("--attach", type=Path, action="append", default=[],
                      help="request-time file or directory, staged under its own name; repeatable")
    prep.add_argument("--compare", type=Path, action="append", default=[], help="extra wording; repeatable")
    prep.add_argument("--runs", type=int, default=2, help="fresh chats per wording (default: 2)")
    prep.add_argument("--review-questions", action="store_true", help="offer one neutral follow-up for questions-only replies")
    for name, help_text in [("run", "call the writer for pending replies, then make the pack"),
                            ("pack", "assemble completed replies offline")]:
        cmd = commands.add_parser(name, help=help_text)
        cmd.add_argument("trial", type=Path)
    args = parser.parse_args(argv)
    {"prepare": prepare, "run": run, "pack": pack}[args.command](args)


if __name__ == "__main__":
    try:
        main()
    except (OSError, ValueError, KeyError, subprocess.TimeoutExpired, EOFError) as error:
        sys.exit(f"Replay: {error}")
