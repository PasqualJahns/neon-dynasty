$lines = Get-Content 'c:/Users/pasqu/OneDrive/Dokumente/neon-dynasty/src/App.jsx'
$bt = [char]96
for ($i = 0; $i -lt $lines.Count; $i++) {
    $line = $lines[$i]
    if ($line -contains $bt) {
        $count = ($line -split $bt -1).Count - 1
        Write-Host "Line $($i+1): $count backticks - $line"
    }
}
Write-Host "Done"