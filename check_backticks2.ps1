$content = [System.IO.File]::ReadAllText('c:/Users/pasqu/OneDrive/Dokumente/neon-dynasty/src/App.jsx')
$bt = [char]96
$positions = New-Object System.Collections.Generic.List[int]
$pos = 0
while (($pos = $content.IndexOf($bt, $pos)) -ge 0) {
    $positions.Add($pos)
    $pos++
}
Write-Host "Found $($positions.Count) backticks at positions: $($positions -join ', ')"