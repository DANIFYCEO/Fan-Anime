$code = @"
using System;
using System.Drawing;
using System.Drawing.Imaging;
using System.Runtime.InteropServices;

public class ImageProcessor2 {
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
            
            // If pixel is very close to the dark blue background (1,2,6)
            if (r < 15 && g < 15 && b < 15) {
                rgbValues[i + 3] = 0; // Fully transparent
                rgbValues[i + 2] = 0;
                rgbValues[i + 1] = 0;
                rgbValues[i] = 0;
            } else {
                // Keep original colors, just ensure alpha is 255
                rgbValues[i + 3] = 255;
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
[ImageProcessor2]::RemoveBackground("C:\Users\Joseph\Documents\AniVerse\aniverse-mobile\assets\logo-wide.png", "C:\Users\Joseph\Documents\AniVerse\aniverse-mobile\assets\logo-wide-transparent.png")
