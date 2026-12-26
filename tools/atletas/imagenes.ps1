# Pasa a JPG las imagenes de los jugadores. Uso: powershell -File tools/atletas/imagenes.ps1 <carpeta de originales>
param([string]$carpeta = '../fuentes')
Add-Type -AssemblyName System.Drawing
$sale = Join-Path (Resolve-Path $carpeta) 'sale'; $dest = Resolve-Path (Join-Path $PSScriptRoot '../../assets/gente')
$jpg = [System.Drawing.Imaging.ImageCodecInfo]::GetImageEncoders() | Where-Object { $_.MimeType -eq 'image/jpeg' }
foreach ($f in Get-ChildItem $sale -Filter *.png) {
  if ($f.Name -like '*-ropa.png') { Copy-Item $f.FullName $dest; continue }
  $q = if ($f.Name -like '*-n.png') { 80 } elseif ($f.Name -like '*-a.png') { 75 } else { 84 }
  $p = New-Object System.Drawing.Imaging.EncoderParameters 1; $p.Param[0] = New-Object System.Drawing.Imaging.EncoderParameter ([System.Drawing.Imaging.Encoder]::Quality, [long]$q)
  $b = New-Object System.Drawing.Bitmap $f.FullName; $n = New-Object System.Drawing.Bitmap $b.Width, $b.Height, ([System.Drawing.Imaging.PixelFormat]::Format24bppRgb)
  $g = [System.Drawing.Graphics]::FromImage($n); $g.DrawImage($b, 0, 0, $b.Width, $b.Height); $n.Save((Join-Path $dest ($f.BaseName + '.jpg')), $jpg, $p); $g.Dispose(); $b.Dispose(); $n.Dispose()
}
