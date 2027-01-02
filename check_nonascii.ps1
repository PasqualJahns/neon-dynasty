$content = [System.IO.File]::ReadAllText('c:/Users/pasqu/OneDrive/Dokumente/neon-dynasty/src/App.jsx')
$nonAscii = New-Object System.Collections.Generic.List[string]
for ($i = 0; $i -lt $content.Length; $i++) {
    $c = $content[$i]
    if ([int][char]$c -gt 127) {
        $lineNum = 1
        $lineStart = 0
        for ($j = 0; $j -lt $i; $j++) {
            if ($content[$j] -eq "`n") { $lineNum++; $lineStart = $j + 1 }
        }
        $col = $i - $lineStart + 1
        $char = [int][char]$c
        $hex = "0x{0:X4}" -f $char
        $nonAscii.Add(("Line {0} Col {1}: U+{2} ('{3}')" -f $lineNum, $col, $hex, $c))
    }
}
Write-Host "Found $($nonAscii.Count) non-ASCII characters:"
$nonAscii | ForEach-Object { Write-Host $_ }