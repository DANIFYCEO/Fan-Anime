async function run() {
  try {
    const res = await fetch('https://animepahe.ru/anime/dbd470fc-4c4f-9e79-bc2d-5ed5a4529329');
    const html = await res.text();
    console.log(html.slice(0, 500));
    const match = html.match(/<li class="dowloads?"><a href="([^"]+)"/i) || html.match(/class="dowloads?"[^>]*href="([^"]+)"/i);
    console.log('Matches:', match);
    if (!match) return console.log('No dl link');
    
    const dlUrl = match[1];
    console.log('DL URL:', dlUrl);
    
    const res2 = await fetch(dlUrl);
    const html2 = await res2.text();
    
    // Find MP4 links
    const mp4Matches = [...html2.matchAll(/href="([^"]+\.mp4[^"]*)"/g)];
    if (mp4Matches.length > 0) {
      console.log('MP4 URLs found:');
      mp4Matches.forEach(m => console.log(m[1]));
    } else {
      console.log('No MP4 found');
    }
  } catch(e) {
    console.error(e);
  }
}
run();
