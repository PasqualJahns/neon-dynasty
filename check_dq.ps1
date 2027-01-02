$lines = Get-Content 'c:/Users/pasqu/OneDrive/Dokumente/neon-dynasty/src/App.jsx'
$dq = [char]34
for ($i = 0; $i -lt $lines.Count; $i++) {
    $line = $lines[$i]
    $count = ($line -split $dq -1).Count - 1
    if ($count % 2 -ne 0) {
        Write-Host "Line $($i+1): $count double quotes - $line"
    }
}
Write-Host "Done checking double quotes"