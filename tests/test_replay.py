from collections import Counter
from contextlib import redirect_stdout
import io
import json
import os
from pathlib import Path
import subprocess
import tempfile
import unittest
from unittest.mock import patch

from kit import replay


class ReplayTests(unittest.TestCase):
    def setUp(self):
        temporary = tempfile.TemporaryDirectory()
        self.addCleanup(temporary.cleanup)
        self.base = Path(temporary.name)
        self.out = self.base / "trial"
        self.request = self.base / "request.md"
        self.request.write_text("Write a brief using material/list.txt. Keep it free.", encoding="utf-8")
        self.material = self.base / "material"
        self.material.mkdir()
        (self.material / "list.txt").write_bytes(b"Original source\r\n")
        self.custom = self.base / "private-wording.md"
        self.custom.write_text("Candidate wording 42", encoding="utf-8")
        self.private = self.out / "private"
        self.log = io.StringIO()
        home = Path("Z:/Synthetic-Profiles/Quillfinch")
        identity = patch.dict(os.environ, {"USER": "FinchLogin", "USERNAME": "FinchLogin",
                                           "HOME": str(home), "USERPROFILE": str(home)})
        identity.start()
        self.addCleanup(identity.stop)
        profile = patch.object(Path, "home", return_value=home)
        profile.start()
        self.addCleanup(profile.stop)

    def command(self, *args):
        with redirect_stdout(self.log):
            replay.main([str(arg) for arg in args])

    def prepare(self, *args):
        self.command("prepare", self.out, "--request", self.request, "--model", "test-writer",
                     "--attach", self.material, "--compare", self.custom, *args)
        return json.loads((self.private / "key.json").read_text(encoding="utf-8"))

    @staticmethod
    def result(args, text):
        event = dict(subtype="success", is_error=False, result=text, session_id="fake-session",
                     modelUsage={"test-writer": {}}, total_cost_usd=0)
        return subprocess.CompletedProcess(args, 0, json.dumps(event).encode(), b"")

    @patch("kit.replay.shutil.which", return_value="fake-writer")
    @patch("kit.replay.subprocess.run")
    def test_full_replay_freezes_inputs_stages_fresh_chats_and_blinds_pack(self, writer, which):
        key = self.prepare()
        self.assertEqual(len(key["trials"]), 6)
        writer.assert_not_called()
        request_bytes = self.request.read_bytes()
        self.request.write_bytes(b"Later, different request")
        (self.material / "list.txt").write_bytes(b"Already finished work")
        folders = []
        wordings = []

        def simulate(args, *, cwd, input, env, **kwargs):
            self.assertEqual(input, request_bytes)
            self.assertEqual((cwd / "material" / "list.txt").read_bytes(), b"Original source\r\n")
            self.assertEqual({p.name for p in cwd.iterdir()}, {"CLAUDE.md", "material"})
            self.assertFalse(any(k == "CLAUDECODE" or k.startswith("CLAUDE_CODE_") for k in env))
            self.assertNotIn("--resume", args)
            self.assertEqual(args[args.index("--setting-sources") + 1], "project")
            self.assertEqual(args[args.index("--tools") + 1], "Read,Glob,Grep")
            self.assertEqual(args[args.index("--permission-mode") + 1], "default")
            self.assertIn("--strict-mcp-config", args)
            self.assertEqual(args[args.index("--model") + 1], "test-writer")
            folders.append(cwd)
            wordings.append((cwd / "CLAUDE.md").read_text(encoding="utf-8"))
            return self.result(args, f"Complete answer number {len(folders)}.")

        writer.side_effect = simulate
        with patch.dict(os.environ, {"CLAUDECODE": "parent", "CLAUDE_CODE_SOMETHING": "parent"}):
            self.command("run", self.out)
        self.assertEqual(len(set(folders)), 6)
        self.assertTrue(all(not folder.exists() for folder in folders))
        self.assertEqual(sorted(Counter(wordings).values()), [2, 2, 2])
        self.assertIn(replay.BASELINE, wordings)
        self.assertIn(self.custom.read_text(encoding="utf-8"), wordings)
        self.assertEqual({p.name for p in (self.out / "judge").iterdir()}, {"files", "pack.md"})
        page = (self.out / "judge" / "pack.md").read_text(encoding="utf-8")
        self.assertIn(request_bytes.decode(), page)
        self.assertNotIn(self.custom.name, page)
        self.assertNotIn("test-writer", page)
        self.assertNotIn(replay.BASELINE, page)
        for number, item in enumerate(key["trials"], 1):
            self.assertIn(f"## Reply {item['label']}\n\nComplete answer number {number}.", page)
        self.command("run", self.out)
        self.assertEqual(writer.call_count, 6)

    @patch("kit.replay.shutil.which", return_value="fake-writer")
    @patch("kit.replay.subprocess.run")
    def test_failed_trial_is_excluded_then_retry_skips_saved_answers(self, writer, which):
        self.prepare("--runs", "1")
        success = self.result([], "A brief")
        bad = json.dumps({"subtype": "error_during_execution", "is_error": True, "result": "Error"}).encode()
        writer.side_effect = [success, subprocess.CompletedProcess([], 0, bad, b""), success, success]
        with self.assertRaisesRegex(ValueError, "no successful reply"):
            self.command("run", self.out)
        self.assertEqual(len(list((self.private / "replies").iterdir())), 1)
        self.assertFalse((self.out / "judge").exists())
        with self.assertRaisesRegex(ValueError, "Missing P"):
            self.command("pack", self.out)
        self.command("run", self.out)
        self.assertEqual(writer.call_count, 4)
        self.assertTrue((self.out / "judge" / "pack.md").is_file())

    @patch("builtins.input", side_effect=["y", "n", "n"])
    @patch("kit.replay.shutil.which", return_value="fake-writer")
    @patch("kit.replay.subprocess.run")
    def test_questions_only_follow_up_reuses_only_that_chat(self, writer, which, answer):
        self.prepare("--runs", "1", "--review-questions")
        writer.side_effect = [self.result([], text) for text in
                              ("Which day?", "The follow-up brief.", "First brief.", "Another first brief.")]
        self.command("run", self.out)
        first, follow_up, *rest = writer.call_args_list
        self.assertIn("--resume", follow_up.args[0])
        self.assertEqual(follow_up.args[0][-1], "fake-session")
        self.assertEqual(follow_up.kwargs["input"], replay.FOLLOW_UP.encode())
        self.assertEqual(follow_up.kwargs["cwd"], first.kwargs["cwd"])
        self.assertTrue(all("--resume" not in call.args[0] for call in [first] + rest))
        page = (self.out / "judge" / "pack.md").read_text(encoding="utf-8")
        self.assertIn("The follow-up brief.", page)
        self.assertNotIn("Which day?", page)

    def test_rejects_competing_project_instructions_and_changed_material(self):
        hidden = self.material / ".claude"
        hidden.mkdir()
        with self.assertRaisesRegex(ValueError, "agent settings"):
            self.prepare()
        self.assertFalse(self.out.exists())
        hidden.rmdir()
        self.prepare()
        (self.private / "material" / "request.txt").write_bytes(b"edited")
        with self.assertRaisesRegex(ValueError, "changed"):
            self.command("run", self.out)

    def test_prepare_rejects_nested_agent_settings(self):
        for directory, filename in [(".codex", "config.toml"), (".claude", "settings.json")]:
            with self.subTest(directory=directory), tempfile.TemporaryDirectory(dir=self.material) as nested:
                settings = Path(nested) / directory
                settings.mkdir()
                (settings / filename).write_bytes(b"# example\n")
                with self.assertRaisesRegex(ValueError, "agent settings"):
                    self.prepare()
                self.assertFalse(self.out.exists())

    def test_pack_rechecks_settings_in_previously_frozen_attachments(self):
        settings = self.material / ".codex"
        settings.mkdir()
        (settings / "config.toml").write_bytes(b"# example\n")
        with patch.object(replay, "CONTROL_FILES", replay.CONTROL_FILES - {".codex"}):
            key = self.prepare("--runs", "1")
        for item in key["trials"]:
            reply = self.private / "replies" / (item["label"] + ".json")
            reply.write_text(json.dumps({"first": {"reply": "Sample brief"}}), encoding="utf-8")
        with self.assertRaisesRegex(ValueError, "agent settings"):
            self.command("pack", self.out)
        self.assertFalse((self.out / "judge").exists())

    def test_repack_removes_names_and_writer_path_from_legacy_pack(self):
        key = self.prepare("--runs", "1")
        folder = r"C:\Users\Wren Finch\AppData\Local\Temp\writer-ygd7a1i9"
        replies = {"P1": "The site belongs to WREN FINCH, who runs an online book club.",
                   "P2": (f"Keep the schedule.\n- Working directory: {folder}\nUse the notes.\n"
                          "Alternate location: /scratch/writer-abcdefgh"),
                   "P3": "Unrelated text: Quillfinches and FinchLogin2."}
        originals = {}
        for item in key["trials"]:
            label = item["label"]
            path = self.private / "replies" / f"{label}.json"
            record = {"first": {"reply": replies[label]}}
            if label == "P2":
                record = {"first": {"reply": "Which day?"}, "follow_up": record["first"]}
            originals[path] = json.dumps(record).encode()
            path.write_bytes(originals[path])

        # Reproduce the published pack format, independently of the new renderer.
        judge = self.out / "judge"
        (judge / "files" / self.material.name).mkdir(parents=True)
        (judge / "files" / self.material.name / "list.txt").write_bytes(b"Original source\r\n")
        sections = [replay.JUDGE.read_text(encoding="utf-8").rstrip(),
                    "## Original request\n\n" + self.request.read_text(encoding="utf-8")]
        sections.extend(f"## Reply {label}\n\n{body}" for label, body in replies.items())
        page = judge / "pack.md"
        legacy = ("\n\n---\n\n".join(sections) + "\n").encode()
        page.write_bytes(legacy + b"Personal judge notes")
        with self.assertRaisesRegex(ValueError, "Move it aside"):
            self.command("pack", self.out)
        self.assertEqual(page.read_bytes(), legacy + b"Personal judge notes")
        page.write_bytes(legacy)
        self.command("pack", self.out)
        safe = page.read_bytes()
        self.assertNotIn(b"wren finch", safe.lower())
        self.assertNotIn(b"writer-ygd7a1i9", safe)
        self.assertNotIn(b"AppData", safe)
        self.assertNotIn(b"/scratch", safe)
        self.assertIn(b"The site belongs to [account name], who runs an online book club.", safe)
        self.assertIn(b"Keep the schedule.\n[local path omitted]\nUse the notes.", safe)
        self.assertIn(("## Reply P3\n\n" + replies["P3"]).encode(), safe)
        self.assertEqual(safe.count(b"Privacy edit by the replay kit"), 2)
        self.assertIn("Keep older copies private", self.log.getvalue())
        self.command("pack", self.out)
        self.assertEqual(page.read_bytes(), safe)
        for path, original in originals.items():
            self.assertEqual(path.read_bytes(), original)

    @patch("kit.replay.shutil.which", return_value="fake-writer")
    @patch("kit.replay.subprocess.run")
    def test_run_catches_local_names_without_a_profile_path_in_the_replies(self, writer, which):
        self.request.write_text("Use the supplied files.\nSource: " + str(Path.home() / "notes"),
                                encoding="utf-8")
        self.prepare("--runs", "1")
        writer.return_value = self.result([], "Quillfinch asked FINCHLOGIN to review it.")
        self.command("run", self.out)
        page = (self.out / "judge" / "pack.md").read_text(encoding="utf-8")
        self.assertNotIn("quillfinch", page.lower())
        self.assertNotIn("finchlogin", page.lower())
        self.assertIn("Use the supplied files.\n[local path omitted]", page)
        self.assertIn("[account name] asked [account name] to review it.", page)
        self.assertEqual(page.count("Privacy edit by the replay kit"), 4)

    def test_judge_handoff_explains_how_to_vary_reply_order(self):
        guide = Path(__file__).resolve().parents[1] / "docs" / "replay-kit.md"
        handoff = guide.read_text(encoding="utf-8").split("### 3. Rank, then reveal")[1]
        self.assertIn("same order", handoff)
        self.assertRegex(handoff, r"reverse.*reply sections.*second judge's copy")
        self.assertIn("heading with its full reply", handoff)
        self.assertIn("labels and the private key unchanged", handoff)
