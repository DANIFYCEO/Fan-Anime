import * as FileSystem from 'expo-file-system/legacy';
import { useStore } from './store';
import { getEpisodeStreamingLinks } from './scraper';

// Use Expo's document directory for storing downloaded episodes
const DOWNLOAD_DIR = `${FileSystem.documentDirectory}aniverse_downloads/`;

/**
 * Ensures the download directory exists.
 */
async function ensureDirExists() {
  const dirInfo = await FileSystem.getInfoAsync(DOWNLOAD_DIR);
  if (!dirInfo.exists) {
    await FileSystem.makeDirectoryAsync(DOWNLOAD_DIR, { intermediates: true });
  }
}

/**
 * Generates a consistent filename for an episode.
 */
function getEpisodeFileName(animeId: number, episodeNumber: number) {
  return `anime_${animeId}_ep_${episodeNumber}.mp4`;
}

/**
 * Checks if an episode is already downloaded.
 */
export async function isEpisodeDownloaded(animeId: number, episodeNumber: number): Promise<boolean> {
  const fileName = getEpisodeFileName(animeId, episodeNumber);
  const fileUri = `${DOWNLOAD_DIR}${fileName}`;
  const fileInfo = await FileSystem.getInfoAsync(fileUri);
  return fileInfo.exists;
}

/**
 * Gets the local URI for a downloaded episode, if it exists.
 */
export async function getDownloadedEpisodeUri(animeId: number, episodeNumber: number): Promise<string | null> {
  const fileName = getEpisodeFileName(animeId, episodeNumber);
  const fileUri = `${DOWNLOAD_DIR}${fileName}`;
  const fileInfo = await FileSystem.getInfoAsync(fileUri);
  return fileInfo.exists ? fileUri : null;
}

/**
 * Downloads an episode in the background.
 * Requires the direct MP4 URL extracted by the WebView Scraper.
 */
export async function downloadEpisodeWithUrl(
  animeId: number,
  animeTitle: string,
  episodeNumber: number,
  episodeTitle: string,
  downloadUrl: string
) {
  const store = useStore.getState();
  
  store.updateDownload(animeId, episodeNumber, { status: 'downloading' });

    try {
      await ensureDirExists();
      const fileName = getEpisodeFileName(animeId, episodeNumber);
      const fileUri = `${DOWNLOAD_DIR}${fileName}`;
  
      store.updateDownload(animeId, episodeNumber, { status: 'downloading', downloadUri: fileUri });

    // 3. Start Expo FileSystem Resumable Download
    const downloadResumable = FileSystem.createDownloadResumable(
      downloadUrl,
      fileUri,
      {},
      (downloadProgress) => {
        const progress = downloadProgress.totalBytesWritten / downloadProgress.totalBytesExpectedToWrite;
        store.updateDownload(animeId, episodeNumber, { progress: Math.round(progress * 100) });
      }
    );

    const result = await downloadResumable.downloadAsync();
    
    if (result && result.status === 200) {
      store.updateDownload(animeId, episodeNumber, { status: 'completed', progress: 100 });
    } else {
      throw new Error(`Download failed with status ${result?.status}`);
    }

  } catch (error: any) {
    console.error('Download failed:', error);
    store.updateDownload(animeId, episodeNumber, { status: 'failed', error: error.message });
  }
}

// Note: downloadMultipleEpisodes is removed because the scraping sequence is now managed by the UI component (WebViewScraper queue).
