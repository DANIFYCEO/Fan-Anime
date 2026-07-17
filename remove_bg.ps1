Add-Type -AssemblyName System.Drawing
$img = [System.Drawing.Bitmap]::FromFile("C:\Users\Joseph\Documents\AniVerse\aniverse-mobile\assets\logo-wide.png")
$out = New-Object System.Drawing.Bitmap $img.Width, $img.Height

for ($y = 0; $y -lt $img.Height; $y++) {
    for ($x = 0; $x -lt $img.Width; $x++) {
        $c = $img.GetPixel($x, $y)
        $r = $c.R
        $g = $c.G
        $b = $c.B
        
        $max = $r
        if ($g -gt $max) { $max = $g }
        if ($b -gt $max) { $max = $b }

        if ($max -eq 0) {
            $out.SetPixel($x, $y, [System.Drawing.Color]::FromArgb(0, 0, 0, 0))
        } else {
            $a = $max
            $nr = [Math]::Min(255, [Math]::Round(($r / $a) * 255))
            $ng = [Math]::Min(255, [Math]::Round(($g / $a) * 255))
            $nb = [Math]::Min(255, [Math]::Round(($b / $a) * 255))
            $out.SetPixel($x, $y, [System.Drawing.Color]::FromArgb($a, $nr, $ng, $nb))
        }
    }
}
$out.Save("C:\Users\Joseph\Documents\AniVerse\aniverse-mobile\assets\logo-wide-transparent.png", [System.Drawing.Imaging.ImageFormat]::Png)
$img.Dispose()
$out.Dispose()
