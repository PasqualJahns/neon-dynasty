$lines = Get-Content 'c:/Users/pasqu/OneDrive/Dokumente/neon-dynasty/src/App.jsx'
$q = [char]39
for ($i = 0; $i -lt $lines.Count; $i++) {
    $line = $lines[$i].TrimEnd()
    if ($line -and $line[-1] -eq $q) {
        Write-Host "Line $($i+1) ends with quote: $line"
    }
}
Write-Host "Done checking"