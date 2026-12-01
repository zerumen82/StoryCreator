Add-Type -AssemblyName System.Drawing
$src = @"
using System;
using System.Runtime.InteropServices;
public class IconProbe {
  [DllImport("user32.dll", CharSet=CharSet.Unicode)]
  public static extern int PrivateExtractIcons(string file, int index, int cx, int cy, IntPtr[] icons, int[] ids, int count, int flags);
  [DllImport("user32.dll")]
  public static extern bool DestroyIcon(IntPtr h);
}
"@
Add-Type -TypeDefinition $src
$exe = $args[0]
$out = $args[1]
foreach ($size in 16, 24, 32, 48, 64, 128, 256) {
  $icons = New-Object IntPtr[] 1
  $ids = New-Object int[] 1
  $n = [IconProbe]::PrivateExtractIcons($exe, 0, $size, $size, $icons, $ids, 1, 0)
  if ($icons[0] -eq [IntPtr]::Zero) { Write-Output "$size : MISSING"; continue }
  $icon = [System.Drawing.Icon]::FromHandle($icons[0])
  $bmp = $icon.ToBitmap()
  $path = Join-Path $out "exe-icon-$size.png"
  $bmp.Save($path, [System.Drawing.Imaging.ImageFormat]::Png)
  Write-Output ("{0} : {1}x{2} -> {3}" -f $size, $bmp.Width, $bmp.Height, $path)
  $bmp.Dispose(); $icon.Dispose(); [void][IconProbe]::DestroyIcon($icons[0])
}
