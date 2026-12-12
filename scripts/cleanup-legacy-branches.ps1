# MSHKUR guarded legacy-branch cleanup
# Run from a local clone of alwaleedm369-hash/MSHKUR in PowerShell.
# Deletes only the exact legacy refs archived on 2026-12-12.
# Keeps main, the pre-cleanup safety branch, and the historical archive branch.

$ErrorActionPreference = 'Stop'
$protected = @(
  'main',
  'archive/main-safety-2026-12-12',
  'archive/legacy-branches-2026-12-12'
)
$archiveSha = 'a48670c201c844c6342034e4a1df365a54c9f4af'
$approvedToDelete = @(
  'alwaleedm369-hash-mshkur-full-platform-upgrade',
  'build/design-car-first',
  'build/design-car-first-main',
  'build/design-car-photo',
  'build/fix-home-photo-binding',
  'build/free-watermark-mvp',
  'build/g0-main-baseline-repair',
  'build/mobile-first-whatsapp',
  'build/phase-01-real-foundation',
  'build/phase-02-engine-core',
  'build/phase-03-agent-workbench',
  'build/phase-03-asset-workflow',
  'build/phase-03-unified-workspace',
  'build/phase-04-local-scene-studio',
  'build/phase-05-manual-glass-tint',
  'build/phase-06-glass-export-fix',
  'build/phase-07-maestro-controls',
  'build/phase-08-asset-compare-history',
  'build/phase-09-crop-save',
  'build/phase-10-durable-cancel',
  'build/phase-11-offline-ad-kit',
  'build/phase-12-launch-hardening',
  'build/phase-13-backup-readiness',
  'build/phase-14-direct-studio-entry',
  'build/phase-14-test-isolation',
  'build/phase-15-production-env',
  'build/phase-16-persistent-paths',
  'build/pin-source-workflow-actions',
  'build/unified-release-candidate',
  'build/unified-release-mainline',
  'docs/first-prototype-review-2026-11-27',
  'docs/mobile-and-commercial-launch',
  'docs/skills-extensions-ux-concept',
  'docs/sync-current-studio-status',
  'docs/unified-knowledge-visual-reference',
  'docs/visual-reference-library',
  'engine-hardening-v1',
  'feat/founder-investigation-repair-skill',
  'feat/g1-home-photo-first-ux',
  'feat/interactive-smart-workspace',
  'feat/mobile-ad-template-gallery-founder-ops',
  'feat/mobile-first-visual-experience',
  'feat/mshkur-engine-mobile-export',
  'feat/product-first-experience-redesign',
  'feat/skills-extensions-workbench-ui',
  'feat/smart-graph-foundation',
  'feat/visual-first-landing',
  'feat/workspace-skills-plugins-ux-concept',
  'fix/bg0-browser-type-declaration',
  'fix/bg0-runtime-required-dependency',
  'fix/ci-install-lifecycle-isolation',
  'fix/main-effect-cleanup',
  'fix/pages-and-aibg-docs',
  'fix/pages-inline-artifact-upload',
  'fix/pages-single-sha-pinned',
  'fix/production-build-and-pages-preview',
  'fix/remove-conflicting-jekyll-pages',
  'fix/remove-root-static-pages-workflow',
  'fix/smart-graph-test-duplicate-import',
  'fix/studio-typecheck-and-browser-types',
  'fix/vehicle-studio-pages-runtime',
  'fix/vercel-typescript-build-2026-11-29',
  'rebuild/product-foundation',
  'research/rebuild-blueprint-2026-11-23',
  'revert-24-build/mobile-first-whatsapp'
)

$origin = (git remote get-url origin).Trim()
if ($origin -notmatch 'github\.com[:/]alwaleedm369-hash/MSHKUR(\.git)?$') {
  throw "Wrong repository remote: $origin"
}
git fetch origin --prune
$remoteLines = @(git ls-remote --heads origin)
$remoteBranches = @{}
foreach ($line in $remoteLines) {
  $parts = $line -split '\s+'
  if ($parts.Length -ge 2 -and $parts[1].StartsWith('refs/heads/')) {
    $remoteBranches[$parts[1].Substring(11)] = $parts[0]
  }
}
foreach ($branch in $protected) {
  if (-not $remoteBranches.ContainsKey($branch)) { throw "Protected branch missing: $branch" }
}
if ($remoteBranches['archive/legacy-branches-2026-12-12'] -ne $archiveSha) {
  throw "Historical archive ref does not match the verified archive commit. No branches deleted."
}
$present = @($approvedToDelete | Where-Object { $remoteBranches.ContainsKey($_) })
if ($present.Count -eq 0) {
  Write-Host "No listed legacy branches remain. Nothing to delete."
  exit 0
}
Write-Host "Repository: $origin"
Write-Host "Protected branches (will be kept): $($protected -join ', ')"
Write-Host "Legacy branches to delete: $($present.Count)"
$present | ForEach-Object { Write-Host "  $_" }
$confirmation = Read-Host "Type DELETE $($present.Count) LEGACY BRANCHES to continue"
if ($confirmation -ne "DELETE $($present.Count) LEGACY BRANCHES") {
  throw "Confirmation did not match. No branches deleted."
}
foreach ($branch in $present) {
  Write-Host "Deleting $branch ..."
  git push origin --delete "$branch"
  if ($LASTEXITCODE -ne 0) { throw "Deletion failed for $branch. Stop and inspect the repository." }
}
git fetch origin --prune
$remaining = @(git ls-remote --heads origin | ForEach-Object {
  ($_ -split '\s+')[1] -replace '^refs/heads/', ''
})
Write-Host "Cleanup finished. Remaining protected branches:"
foreach ($branch in $protected) {
  if ($remaining -contains $branch) { Write-Host "  $branch" } else { Write-Warning "Missing protected branch: $branch" }
}
$unexpected = @($remaining | Where-Object { $_ -notin $protected })
if ($unexpected.Count) {
  Write-Warning "Other branches remain (not in this cleanup list):"
  $unexpected | ForEach-Object { Write-Host "  $_" }
}
