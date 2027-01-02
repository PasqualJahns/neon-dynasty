$lines = Get-Content 'c:/Users/pasqu/OneDrive/Dokumente/neon-dynasty/src/App.jsx'
for ($i = 0; $i -lt $lines.Count; $i++) {
    $line = $lines[$i]
    if ($line -match '\\$') {
        Write-Host "Line $($i+1) ends with backslash: $line"
    }
}
Write-Host "Done checking backslashes"