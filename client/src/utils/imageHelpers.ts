/**
 * Image loading helper utilities for handling fallbacks
 * and ensuring reliable image loading
 */

/**
 * Interface for products that may have backup images
 */
export interface ImageFallbackOptions {
  backupImageUrl?: string;
  backupImageUrls?: string[];
}

/**
 * Handles image loading error by trying fallback URLs
 * @param event The error event from image loading
 * @param options Options containing fallback image URLs
 * @returns void
 */
export function handleImageError(
  event: React.SyntheticEvent<HTMLImageElement, Event>,
  options?: ImageFallbackOptions
): void {
  const target = event.target as HTMLImageElement;
  const originalSrc = target.src;
  const { backupImageUrl, backupImageUrls } = options || {};
  
  console.log(`Image failed to load: ${originalSrc}`);
  
  // If we have a backup image URL, try it first
  if (backupImageUrl && backupImageUrl !== originalSrc) {
    console.log(`Trying backup image URL: ${backupImageUrl}`);
    target.src = backupImageUrl;
    return;
  }
  
  // If we have backup image URLs array, try the next one
  if (backupImageUrls && backupImageUrls.length > 0) {
    // Find the current index in the backup array
    const currentIndex = backupImageUrls.findIndex(url => url === originalSrc);
    
    // If we found the current URL in the array and there's a next one, use it
    if (currentIndex >= 0 && currentIndex < backupImageUrls.length - 1) {
      const nextBackupUrl = backupImageUrls[currentIndex + 1];
      console.log(`Trying next backup image URL: ${nextBackupUrl}`);
      target.src = nextBackupUrl;
      return;
    }
    
    // If current URL is not in the array, try the first backup
    if (currentIndex === -1) {
      console.log(`Trying first backup image URL: ${backupImageUrls[0]}`);
      target.src = backupImageUrls[0];
      return;
    }
  }
  
  // If we've exhausted all options or have no backups, use a placeholder
  // Use a reliable placeholder service
  const brandText = target.alt || 'Product';
  target.src = `https://placehold.co/600x400/e2e8f0/1e293b?text=${encodeURIComponent(brandText)}`;
  
  // Remove hover effects for placeholder
  target.classList.remove('hover:scale-105', 'hover:scale-110');
}