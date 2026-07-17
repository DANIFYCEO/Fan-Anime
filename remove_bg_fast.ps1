$code = @"
using System;
using System.Drawing;
using System.Drawing.Imaging;
using System.Runtime.InteropServices;

public class ImageProcessor {
    public static void RemoveBackground(string inFile, string outFile) {
        Bitmap img = new Bitmap(inFile);
        Rectangle rect = new Rectangle(0, 0, img.Width, img.Height);
        BitmapData bmpData = img.LockBits(rect, ImageLockMode.ReadWrite, PixelFormat.Format32bppArgb);
        
        int bytes = Math.Abs(bmpData.Stride) * img.Height;
        byte[] rgbValues = new byte[bytes];
        Marshal.Copy(bmpData.Scan0, rgbValues, 0, bytes);
        
        for (int i = 0; i < bytes; i += 4) {
            byte b = rgbValues[i];
            byte g = rgbValues[i + 1];
            byte r = rgbValues[i + 2];
            
            byte max = Math.Max(r, Math.Max(g, b));
            if (max == 0) {
                rgbValues[i + 3] = 0; // alpha
            } else {
                double a = max;
                rgbValues[i + 2] = (byte)Math.Min(255, Math.Round((r / a) * 255));
                rgbValues[i + 1] = (byte)Math.Min(255, Math.Round((g / a) * 255));
                rgbValues[i]     = (byte)Math.Min(255, Math.Round((b / a) * 255));
                rgbValues[i + 3] = max;
            }
        }
        
        Marshal.Copy(rgbValues, 0, bmpData.Scan0, bytes);
        img.UnlockBits(bmpData);
        img.Save(outFile, ImageFormat.Png);
        img.Dispose();
    }
}
"@
Add-Type -TypeDefinition $code -ReferencedAssemblies System.Drawing
[ImageProcessor]::RemoveBackground("C:\Users\Joseph\Documents\AniVerse\aniverse-mobile\assets\logo-wide.png", "C:\Users\Joseph\Documents\AniVerse\aniverse-mobile\assets\logo-wide-transparent.png")
