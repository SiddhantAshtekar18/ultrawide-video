// Content script that runs on all web pages
let currentMode = 'normal';
// Hardcoded 21:9 ratio for the 'force' mode
const ASPECT_RATIO_21_9 = { width: 21, height: 9 }; 
const styleId = 'ultrawide-video-extension-styles';

// --- Helper Functions ---

function isFullscreen() {
  return (
    document.fullscreenElement ||
    document.webkitFullscreenElement ||
    document.mozFullScreenElement ||
    document.msFullscreenElement
  );
}

function getVideoElement() {
    // Tries to find the most likely video element being played fullscreen.
    const videos = document.querySelectorAll('video');
    if (videos.length === 1) return videos[0];
    
    // Tries to find a video that is currently visible and playing/active
    const activeVideos = Array.from(videos).filter(v => 
        v.clientWidth > 100 && v.clientHeight > 100 && v.currentTime > 0 && !v.paused
    );

    return activeVideos.length > 0 ? activeVideos[0] : (videos.length > 0 ? videos[0] : null);
}

// --- Style Application Logic ---

function applyStyles() {
  let style = document.getElementById(styleId);
  if (!style) {
    style = document.createElement('style');
    style.id = styleId;
    document.head.appendChild(style);
  }

  const video = getVideoElement();
  let css = '';

  // 1. If not fullscreen OR mode is 'normal' OR no video found:
  if (!isFullscreen() || currentMode === 'normal' || !video) {
    // Clear all injected styles to let the page's original CSS control the video.
    css = `
      video.ultrawide-applied-mode {
        /* Clear all aggressive styles applied previously */
        width: initial !important;
        height: initial !important;
        max-width: initial !important;
        max-height: initial !important;
        object-fit: initial !important;
        object-position: initial !important;
        position: initial !important;
        transform: initial !important;
        z-index: initial !important;
      }
    `;
    if (video) video.classList.remove('ultrawide-applied-mode');
  } 
  
  // 2. If fullscreen AND mode is active:
  else {
    video.classList.add('ultrawide-applied-mode');
      
    // General styles for all fullscreen modes to cover the whole screen
    let generalFullScreenCSS = `
        .ultrawide-applied-mode { 
            position: fixed !important;
            top: 0 !important;
            left: 0 !important;
            min-width: 100% !important;
            min-height: 100% !important;
            z-index: 2147483647 !important;
        }
    `;

    if (currentMode === 'crop') {
        // CROP 21:9: Uses object-fit: cover to fill the screen, cropping edges.
        css = generalFullScreenCSS + `
            .ultrawide-applied-mode {
                width: 100vw !important;
                height: 100vh !important;
                object-fit: cover !important;
                object-position: center !important; 
                transform: none !important; 
            }
        `;
    } else if (currentMode === 'force') {
        // FORCE RATIO: Uses CSS to set a forced aspect ratio (21:9) and centers it.
        const ratio = ASPECT_RATIO_21_9.width / ASPECT_RATIO_21_9.height;
        // Calculate height as a percentage of viewport width (100vw / ratio)
        const heightVW = 100 / ratio; 

        css = generalFullScreenCSS + `
            .ultrawide-applied-mode {
                /* Set the dimensions based on the forced ratio (21:9) */
                width: 100vw !important; 
                height: ${heightVW}vw !important;
                
                /* Center the element on the screen */
                top: 50% !important;
                left: 50% !important;
                transform: translate(-50%, -50%) !important;

                object-fit: fill !important; /* Stretch to fill the new dimensions */
                object-position: center !important;
            }
        `;
    }
  }

  style.textContent = css;
}

// --- Event Listeners ---

// Listen for mode changes from popup
browser.runtime.onMessage.addListener((message) => {
  if (message.type === 'SET_VIDEO_MODE') {
    currentMode = message.mode || 'normal';
    
    // 🚨 FIX: Save the new mode to storage immediately for persistence.
    // This is the key to ensuring it persists on page reload or tab switch.
    browser.storage.local.set({ videoMode: currentMode }).catch(console.error);

    applyStyles();
  }
});

// Reapply styles on fullscreen changes
document.addEventListener('fullscreenchange', applyStyles);
document.addEventListener('webkitfullscreenchange', applyStyles);
document.addEventListener('mozfullscreenchange', applyStyles);
document.addEventListener('MSFullscreenChange', applyStyles);

// Initialize: Get saved mode and apply styles
browser.storage.local.get(['videoMode']).then((result) => {
  if (result.videoMode) currentMode = result.videoMode;
  applyStyles();
}).catch(() => applyStyles());

