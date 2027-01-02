$content = [System.IO.File]::ReadAllText('c:/Users/pasqu/OneDrive/Dokumente/neon-dynasty/src/App.jsx')
$lines = $content -split "`r`n"
$q = [char]39
for ($i = 0; $i -lt $lines.Length; $i++) {
    $line = $lines[$i]
    $trimmed = $line.TrimEnd()
    if ($trimmed -and $trimmed[-1] -eq $q) {
        # Check if next line starts with content that could be string continuation
        if ($i + 1 -lt $lines.Length) {
            $nextLine = $lines[$i + 1].TrimStart()
            if ($nextLine -and $nextLine[0] -ne $q -and $nextLine[0] -ne ',' -and $nextLine[0] -ne ')' -and $nextLine[0] -ne '}') {
                Write-Host "Line $($i+1) ends with quote, next line doesn't continue properly: $trimmed"
                Write-Host "  Next line: $nextLine"
            }
        }
    }
}
Write-Host "Done"