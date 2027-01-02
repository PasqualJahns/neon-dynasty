$lines = Get-Content 'c:/Users/pasqu/OneDrive/Dokumente/neon-dynasty/src/App.jsx'
$quote = [char]39
for ($i = 0; $i -lt $lines.Count; $i++) {
    $line = $lines[$i]
    $count = ($line -split $quote -1).Count - 1
    if ($count % 2 -ne 0) {
        Write-Host "Line $($i+1): $count quotes - $line"
    }
}
Write-Host "Done checking"