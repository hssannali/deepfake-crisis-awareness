# Builds the final .html pages from src/*.page.html by inserting the shared partials.
# Run:  powershell -File build.ps1
$root = $PSScriptRoot
$src  = Join-Path $root 'src'
$enc  = New-Object System.Text.UTF8Encoding $false
function Read-Part($n) { [IO.File]::ReadAllText((Join-Path $src $n), $enc) }
$head = Read-Part 'head.html'; $header = Read-Part 'header.html'
$footer = Read-Part 'footer.html'; $face = Read-Part 'face.html'
Get-ChildItem $src -Filter '*.page.html' | ForEach-Object {
  $t = [IO.File]::ReadAllText($_.FullName, $enc)
  $t = $t.Replace('<!--HEAD-->', $head).Replace('<!--HEADER-->', $header).Replace('<!--FOOTER-->', $footer).Replace('<!--FACE-->', $face)
  $out = Join-Path $root ($_.Name -replace '\.page\.html$', '.html')
  [IO.File]::WriteAllText($out, $t, $enc)
  Write-Host "built $out"
}
