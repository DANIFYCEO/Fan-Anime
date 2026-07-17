const Jimp = require('jimp');

async function process() {
  try {
    const image = await Jimp.read('assets/logo-wide.png');
    image.scan(0, 0, image.bitmap.width, image.bitmap.height, function(x, y, idx) {
      const r = this.bitmap.data[idx + 0];
      const g = this.bitmap.data[idx + 1];
      const b = this.bitmap.data[idx + 2];
      
      const alpha = Math.max(r, g, b);
      
      if (alpha === 0) {
        this.bitmap.data[idx + 3] = 0; // Fully transparent
      } else {
        this.bitmap.data[idx + 0] = Math.min(255, Math.round((r / alpha) * 255));
        this.bitmap.data[idx + 1] = Math.min(255, Math.round((g / alpha) * 255));
        this.bitmap.data[idx + 2] = Math.min(255, Math.round((b / alpha) * 255));
        this.bitmap.data[idx + 3] = alpha;
      }
    });
    
    // Some Jimp versions use writeAsync, some use write with callback
    if (image.writeAsync) {
      await image.writeAsync('assets/logo-wide-transparent.png');
    } else {
      image.write('assets/logo-wide-transparent.png');
    }
    console.log('Done!');
  } catch(e) {
    console.error(e);
  }
}
process();
