$lines = Get-Content 'c:/Users/pasqu/OneDrive/Dokumente/neon-dynasty/src/App.jsx'
$q = [char]39
for ($i = 0; $i -lt $lines.Count; $i++) {
    $line = $lines[$i]
    $count = ($line -split $q -1).Count - 1
    $endsWithQuote = $line -and $line[-1] -eq $q
    if ($count % 2 -ne 0 -and -not $endsWithQuote) {
        Write-Host "Line $($i+1): $count quotes, doesn't end with quote: $line"
    }
}
Write-Host "Done"