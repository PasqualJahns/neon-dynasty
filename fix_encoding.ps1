$path = 'c:/Users/pasqu/OneDrive/Dokumente/neon-dynasty/src/App.jsx'
$content = [System.IO.File]::ReadAllText($path)

# Fix common UTF-8-as-Latin-1 misencodings
# Ã¼ -> ü (0xC3 0xBC read as Latin-1)
$content = $content -replace 'Ã¼', 'ü'
# Ã¶ -> ö (0xC3 0xB6 read as Latin-1)
$content = $content -replace 'Ã¶', 'ö'
# Ã¤ -> ä (0xC3 0xA4 read as Latin-1)
$content = $content -replace 'Ã¤', 'ä'
# Ã„ -> Ä (0xC3 0x84 read as Latin-1)
$content = $content -replace 'Ã„', 'Ä'
# Ã– -> Ö (0xC3 0x96 read as Latin-1)
$content = $content -replace 'Ã–', 'Ö'
# Ãœ -> Ü (0xC3 0x9C read as Latin-1)
$content = $content -replace 'Ãœ', 'Ü'
# â€ Â -> ← (0xE2 0x86 0x92 read as Latin-1)
$content = $content -replace 'â€Â', '←'
# â‚¬Â¢ -> € (0xE2 0x82 0xAC read as Latin-1)
$content = $content -replace 'â‚¬Â¢', '€'
# â€¢ -> • (0xE2 0x80 0xA2 read as Latin-1)
$content = $content -replace 'â€¢', '•'

[System.IO.File]::WriteAllText($path, $content)
Write-Host "Encoding fix complete"