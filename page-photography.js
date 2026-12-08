/**
 * ============================================================================
 * PHOTOGRAPHY PAGE — LIGHTBOX FUNCTIONALITY
 * ============================================================================
 * Lightbox gallery with keyboard navigation, arrow buttons, and accessibility
 * - Click/keyboard to open fullscreen image view
 * - Arrow keys or buttons to navigate
 * - Escape key or close button to exit
 * - Touch swipe support (left/right)
 */

/**
 * Initialize lightbox gallery functionality
 * Manages image opening, navigation, and closing
 */
function initializeLightbox() {
  const gallery = document.getElementById('gallery');
  const lightbox = document.getElementById('lightbox');
  const lightboxImage = document.getElementById('lightbox-image');
  const lightboxCounter = document.getElementById('lightbox-counter');
  const closeBtn = document.querySelector('.lightbox__close');
  const prevBtn = document.querySelector('.lightbox__prev');
  const nextBtn = document.querySelector('.lightbox__next');

  if (!gallery || !lightbox) return;

  const galleryItems = Array.from(gallery.querySelectorAll('.gallery__item'));
  let currentIndex = 0;

  /**
   * Open lightbox and display image at given index
   * @param {number} index - Index of image to display
   */
  function openLightbox(index) {
    currentIndex = index;
    const item = galleryItems[currentIndex];
    
    // Get the placeholder text as fallback
    const placeholder = item.querySelector('.placeholder');
    const imgAlt = placeholder ? placeholder.textContent : `Image ${currentIndex + 1}`;
    
    // For now, use a placeholder. In production, update to actual image src
    lightboxImage.src = 'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" width="600" height="600"%3E%3Crect fill="%23e5e3e0" width="600" height="600"/%3E%3Ctext x="50%25" y="50%25" text-anchor="middle" dy=".3em" fill="%239a9a9a" font-family="Inter, sans-serif" font-size="18" font-style="italic"%3E' + encodeURIComponent(imgAlt) + '%3C/text%3E%3C/svg%3E';
    lightboxImage.alt = imgAlt;
    
    lightbox.classList.add('is-open');
    document.body.style.overflow = 'hidden';
    updateCounter();
    closeBtn.focus();
  }

  /**
   * Close lightbox and restore scroll
   */
  function closeLightbox() {
    lightbox.classList.remove('is-open');
    document.body.style.overflow = '';
  }

  /**
   * Navigate to next image with wrap-around
   */
  function nextImage() {
    currentIndex = (currentIndex + 1) % galleryItems.length;
    openLightbox(currentIndex);
  }

  /**
   * Navigate to previous image with wrap-around
   */
  function prevImage() {
    currentIndex = (currentIndex - 1 + galleryItems.length) % galleryItems.length;
    openLightbox(currentIndex);
  }

  /**
   * Update image counter display
   */
  function updateCounter() {
    lightboxCounter.textContent = `${currentIndex + 1} / ${galleryItems.length}`;
  }

  // Gallery item click handlers
  galleryItems.forEach((item, index) => {
    item.addEventListener('click', () => openLightbox(index));
    item.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        openLightbox(index);
      }
    });
  });

  // Close button
  if (closeBtn) {
    closeBtn.addEventListener('click', closeLightbox);
  }

  // Navigation buttons
  if (prevBtn) {
    prevBtn.addEventListener('click', prevImage);
  }
  if (nextBtn) {
    nextBtn.addEventListener('click', nextImage);
  }

  // Click outside image to close
  lightbox.addEventListener('click', (e) => {
    if (e.target === lightbox) {
      closeLightbox();
    }
  });

  // Keyboard navigation
  document.addEventListener('keydown', (e) => {
    if (!lightbox.classList.contains('is-open')) return;

    switch (e.key) {
      case 'Escape':
        closeLightbox();
        break;
      case 'ArrowRight':
        e.preventDefault();
        nextImage();
        break;
      case 'ArrowLeft':
        e.preventDefault();
        prevImage();
        break;
      default:
        break;
    }
  });

  // Touch swipe support
  let touchStartX = 0;
  let touchEndX = 0;

  lightbox.addEventListener('touchstart', (e) => {
    touchStartX = e.changedTouches[0].screenX;
  }, false);

  lightbox.addEventListener('touchend', (e) => {
    touchEndX = e.changedTouches[0].screenX;
    handleSwipe();
  }, false);

  /**
   * Handle swipe gesture
   * Swipe right = previous image
   * Swipe left = next image
   */
  function handleSwipe() {
    const swipeThreshold = 50;
    const diff = touchStartX - touchEndX;

    if (Math.abs(diff) > swipeThreshold) {
      if (diff > 0) {
        // Swiped left, show next image
        nextImage();
      } else {
        // Swiped right, show previous image
        prevImage();
      }
    }
  }
}

// Initialize when DOM is ready
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initializeLightbox);
} else {
  initializeLightbox();
}
