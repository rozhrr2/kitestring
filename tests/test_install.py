import codecs
import os
from pathlib import Path
import subprocess
import sys
import tempfile
import unittest


ROOT = Path(__file__).resolve().parents[1]
RULE = next((ROOT / "rule").glob("*.md")).read_text(encoding="utf-8-sig").splitlines()


class InstallerCases:
    def setUp(self):
        temporary = tempfile.TemporaryDirectory()
        self.addCleanup(temporary.cleanup)
        self.base = Path(temporary.name)
        self.project = self.base / "sample project"
        self.project.mkdir()
        self.claude_dir = self.base / "user claude"
        self.codex_dir = self.base / "user codex"
        self.env = dict(os.environ, HOME=str(self.base), USERPROFILE=str(self.base),
                        CODEX_HOME=str(self.codex_dir), CLAUDE_CONFIG_DIR=str(self.claude_dir))

    def invoke(self, target, *flags, project=False, valid=True):
        args = ["--target", target, *flags]
        if project:
            args += ["--project", str(self.project)]
        if self.powershell:
            script = ["powershell.exe", "-NoProfile", "-NonInteractive", "-ExecutionPolicy", "RemoteSigned",
                      "-File", str(ROOT / "install" / "install.ps1")]
            args = [arg.replace("--", "-", 1) if arg.startswith("--") else arg for arg in args]
        else:
            script = [sys.executable, "-B", str(ROOT / "install" / "install.py")]
        process = subprocess.run(script + args, cwd=self.base, env=self.env, capture_output=True,
                                 encoding="utf-8", errors="replace", timeout=30)
        self.assertEqual(process.returncode == 0, valid, process.stdout + process.stderr)
        return process.stdout + process.stderr

    def test_project_preview_install_repeat_and_undo_keep_original_bytes(self):
        claude = self.project / "CLAUDE.md"
        codex = self.project / "AGENTS.md"
        original = codecs.BOM_UTF8 + "@shared.md\r\n\r\nCafé ☕\n@team.md".encode("utf-8")
        claude.write_bytes(original)
        preview = self.invoke("both", project=True)
        self.assertIn(RULE[0], preview)
        self.assertIn("CLAUDE.md", preview)
        self.assertEqual(claude.read_bytes(), original)
        self.assertFalse(codex.exists())
        self.invoke("both", "--apply", project=True)
        installed = claude.read_bytes()
        self.assertTrue(installed.startswith(codecs.BOM_UTF8 + RULE[0].encode() + b"\r\n"))
        self.assertTrue(installed.endswith(original[len(codecs.BOM_UTF8):]))
        self.assertEqual(codex.read_text(encoding="utf-8").splitlines(), RULE)
        self.assertEqual(self.invoke("both", "--apply", project=True).count("already installed"), 2)
        self.assertEqual(claude.read_bytes(), installed)
        extra = b"\r\n@later.md"
        with claude.open("ab") as stream:
            stream.write(extra)
        self.invoke("both", "--remove", "--apply", project=True)
        self.assertEqual(claude.read_bytes(), original + extra)
        self.assertFalse(codex.exists())
        self.assertFalse(self.claude_dir.exists())
        self.assertFalse(self.codex_dir.exists())

    def test_user_scope_honors_configured_homes_and_restores_empty_file(self):
        self.claude_dir.mkdir()
        existing = self.claude_dir / "CLAUDE.md"
        existing.touch()
        self.invoke("both", "--apply")
        self.assertEqual(existing.read_text(encoding="utf-8").splitlines(), RULE)
        self.assertTrue((self.codex_dir / "AGENTS.md").is_file())
        self.invoke("both", "--remove", "--apply")
        self.assertEqual(existing.read_bytes(), b"")
        self.assertFalse((self.codex_dir / "AGENTS.md").exists())

    def test_shared_project_preview_explains_claude_precedence_and_codex_target(self):
        agents = self.project / "AGENTS.md"
        original = b"Keep the project instructions.\n"
        agents.write_bytes(original)
        flag = "-Target codex" if self.powershell else "--target codex"
        for target in ("both", "claude"):
            with self.subTest(target=target):
                preview = self.invoke(target, project=True)
                self.assertIn("new CLAUDE.md in place of this project's AGENTS.md", preview)
                self.assertIn(flag, preview)
                self.assertIn("both agents", preview)
                self.assertEqual(agents.read_bytes(), original)
                self.assertFalse((self.project / "CLAUDE.md").exists())
        applied = self.invoke("codex", "--apply", project=True)
        self.assertNotIn("new CLAUDE.md", applied)
        self.assertIn(RULE[0].encode(), agents.read_bytes())
        self.assertTrue(agents.read_bytes().endswith(original))
        self.assertFalse((self.project / "CLAUDE.md").exists())

    def test_preflight_blocks_truncation_and_conflicting_markers(self):
        claude = self.project / "CLAUDE.md"
        codex = self.project / "AGENTS.md"
        codex.write_bytes(b"x" * 32768)
        self.assertIn("32 KiB", self.invoke("both", "--apply", project=True, valid=False))
        self.assertFalse(claude.exists())
        self.assertEqual(codex.stat().st_size, 32768)
        broken = (RULE[0] + "\nkeep my edit").encode()
        claude.write_bytes(broken)
        self.assertIn("markers", self.invoke("claude", "--remove", "--apply", project=True, valid=False))
        self.assertEqual(claude.read_bytes(), broken)


class PythonInstaller(InstallerCases, unittest.TestCase):
    powershell = False


@unittest.skipUnless(os.name == "nt", "Windows PowerShell 5.1 installer")
class WindowsInstaller(InstallerCases, unittest.TestCase):
    powershell = True
