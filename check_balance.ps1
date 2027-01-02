$content = [System.IO.File]::ReadAllText('c:/Users/pasqu/OneDrive/Dokumente/neon-dynasty/src/App.jsx')
$bt = ($content -split '`').Count - 1
$q = [char]39
$sq = ($content -split $q).Count - 1
$dq = ($content -split '"').Count - 1
Write-Host "Backticks: $bt (even: $($bt % 2 -eq 0))"
Write-Host "Single quotes: $sq (even: $($sq % 2 -eq 0))"
Write-Host "Double quotes: $dq (even: $($dq % 2 -eq 0))"
Write-Host "Total lines: $((Get-Content 'c:/Users/pasqu/OneDrive/Dokumente/neon-dynasty/src/App.jsx').Count)"