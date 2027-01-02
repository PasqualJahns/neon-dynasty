$lines = Get-Content 'c:/Users/pasqu/OneDrive/Dokumente/neon-dynasty/src/App.jsx'
for ($i = 464; $i -le 475; $i++) {
    if ($i -lt $lines.Count) {
        Write-Host ("Line {0}: {1}" -f ($i+1), $lines[$i])
    } else {
        Write-Host ("Line {0}: (does not exist)" -f ($i+1))
    }
}