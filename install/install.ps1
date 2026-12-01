# Works in Windows PowerShell 5.1 and PowerShell 7.
[CmdletBinding()]
param(
    [Parameter(Mandatory)][ValidateSet('claude','codex','both')][string]$Target,
    [string]$Project,
    [switch]$Remove,
    [switch]$Apply
)
$ErrorActionPreference = 'Stop'
$utf8 = [Text.UTF8Encoding]::new($false, $true)

function Read-Target($Path) {
    $item = Get-Item -LiteralPath $Path -Force -ErrorAction SilentlyContinue
    if ($null -eq $item) { return $null }
    if ($item.PSIsContainer -or ($item.Attributes -band [IO.FileAttributes]::ReparsePoint)) {
        throw "Expected a regular instruction file at $Path."
    }
    # Decode explicitly so a leading UTF-8 BOM remains part of the string.
    return $utf8.GetString([IO.File]::ReadAllBytes($Path))
}

function Get-Change($Path) {
    $original = Read-Target $Path
    $body = [string]$original
    $bom = ''
    if ($body.StartsWith([string][char]0xFEFF, [StringComparison]::Ordinal)) {
        $bom = [string][char]0xFEFF
        $body = $body.Substring(1)
    }
    if ($body.Contains([string][char]0)) { throw "Expected UTF-8 Markdown at $Path." }
    $startCount = [regex]::Matches($body, [regex]::Escape($lines[0])).Count
    $endCount = [regex]::Matches($body, [regex]::Escape($lines[-1])).Count
    $updated = $original
    if ($startCount -eq 0 -and $endCount -eq 0) {
        $action = 'absent'
        if (!$Remove) {
            $eol = [regex]::Match($body, '\r?\n').Value
            if (!$eol) { $eol = [string][char]10 }
            $boundary = $eol
            # Preserve the distinction between an empty file and an absent one.
            if ($null -ne $original -and $original.Length -eq 0) { $boundary = '' }
            $updated = $bom + ($lines -join $eol) + $boundary + $body
            $action = if ($null -eq $original) { 'create' } else { 'add' }
        }
    } else {
        $block = [regex]::Match($body, $blockPattern)
        if ($startCount -ne 1 -or $endCount -ne 1 -or !$block.Success) {
            throw "The marked block in $Path was edited or its markers conflict. Compare it with rule/ first."
        }
        $action = 'already installed'
        if ($Remove) {
            $updated = $bom + $body.Remove($block.Index, $block.Length)
            $action = 'remove block'
            if (!$updated.Length -and $block.Value.EndsWith([string][char]10)) {
                $updated = $null
                $action = 'delete rule-only file'
            }
        }
    }
    if ([IO.Path]::GetFileName($Path) -eq 'AGENTS.md' -and !$Remove) {
        $override = Join-Path ([IO.Path]::GetDirectoryName($Path)) 'AGENTS.override.md'
        if ([IO.File]::Exists($override) -and [IO.File]::ReadAllText($override).Trim()) {
            throw "Codex loads $override first. Copy the rule there manually."
        }
        if ($utf8.GetByteCount($updated) -gt 32768) {
            throw "$Path would exceed the default Codex 32 KiB budget."
        }
    }
    [pscustomobject]@{ Path=$Path; Original=$original; Updated=$updated; Action=$action }
}

function Write-Change($Change) {
    $path = $Change.Path
    $dir = [IO.Path]::GetDirectoryName($path)
    [void][IO.Directory]::CreateDirectory($dir)
    if (![object]::Equals((Read-Target $path), $Change.Original)) {
        throw "File changed after preview. Run the command again: $path"
    }
    if ($null -eq $Change.Updated) {
        [IO.File]::Delete($path)
        return
    }
    $tmp = Join-Path $dir ([IO.Path]::GetRandomFileName())
    $stream = [IO.File]::Open($tmp, 'CreateNew', 'Write', 'None')
    try {
        try {
            $data = $utf8.GetBytes($Change.Updated)
            $stream.Write($data, 0, $data.Length)
        } finally { $stream.Dispose() }
        if ($null -eq $Change.Original) {
            [IO.File]::Move($tmp, $path)
        } else {
            [IO.File]::Replace($tmp, $path, [System.Management.Automation.Language.NullString]::Value)
        }
    } finally {
        if ([IO.File]::Exists($tmp)) { [IO.File]::Delete($tmp) }
    }
}

$sources = @(Get-ChildItem -LiteralPath (Join-Path $PSScriptRoot '../rule') -Filter '*.md' -File)
if ($sources.Count -ne 1) { throw 'Expected one Markdown file in rule/.' }
$lines = [IO.File]::ReadAllLines($sources[0].FullName, $utf8)
if (!$lines[0].StartsWith('<!-- ') -or !$lines[-1].EndsWith(' -->')) {
    throw 'Expected a marked Markdown block in rule/.'
}
$escaped = $lines | ForEach-Object { [regex]::Escape($_) }
$blockPattern = '(?m)^' + ($escaped -join '\r?\n') + '(?:\r?\n|\z)'

if ($Project) {
    $Project = (Get-Item -LiteralPath $Project).FullName
    if (![IO.Directory]::Exists($Project)) { throw "Expected a project directory: $Project" }
}
$paths = @(
    if ($Target -in 'claude','both') {
        $folder = if ($Project) { $Project } elseif ($env:CLAUDE_CONFIG_DIR) { $env:CLAUDE_CONFIG_DIR } else { Join-Path $HOME '.claude' }
        Join-Path $folder 'CLAUDE.md'
    }
    if ($Target -in 'codex','both') {
        $folder = if ($Project) { $Project } elseif ($env:CODEX_HOME) { $env:CODEX_HOME } else { Join-Path $HOME '.codex' }
        Join-Path $folder 'AGENTS.md'
    }
)
$plan = @(foreach ($path in $paths) { Get-Change ($ExecutionContext.SessionState.Path.GetUnresolvedProviderPathFromPSPath($path)) })
foreach ($entry in $plan) {
    Write-Output "$($entry.Action): $($entry.Path)"
    if ($Project -and $entry.Action -eq 'create' -and [IO.Path]::GetFileName($entry.Path) -eq 'CLAUDE.md' -and
        [IO.File]::Exists((Join-Path $Project 'AGENTS.md'))) {
        Write-Output ("Claude Code's default discovery loads the new CLAUDE.md in place of this project's AGENTS.md. " +
            "If Claude already reads AGENTS.md, use -Target codex with the same project to add the rule " +
            "there for both agents. Check active files with /memory in Claude.")
    }
}
$changes = @($plan | Where-Object { ![object]::Equals($_.Original, $_.Updated) })
if ($changes.Count) {
    Write-Output ''
    Write-Output $lines
    if ($Apply) {
        foreach ($entry in $changes) { Write-Change $entry }
        Write-Output 'Applied.'
    } else { Write-Output 'Preview only. Repeat with -Apply to write.' }
}
