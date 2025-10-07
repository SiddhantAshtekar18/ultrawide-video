// Theme configuration
const themes = {
    cyber: { name: 'Cyber Purple' },
    neon: { name: 'Neon Blue' },
    matrix: { name: 'Matrix Green' },
    sunset: { name: 'Sunset Orange' },
    galaxy: { name: 'Galaxy Pink' },
    arctic: { name: 'Arctic Cyan' }
};

// Mode IDs for buttons
const modeButtons = ['crop', 'force'];

// Get current mode and theme from storage and update UI
function updateUI() {
    // Ensure we attempt to fetch mode and theme
    browser.storage.local.get(['videoMode', 'colorTheme']).then((result) => {
        const mode = result.videoMode || 'normal';
        const theme = result.colorTheme || 'cyber';
        
        // Update mode buttons
        document.querySelectorAll('.mode-btn, .normal-btn').forEach(btn => {
            btn.classList.remove('active');
        });
        
        // Find the button corresponding to the current mode (could be 'normal', 'crop', or 'force')
        const activeModeButton = document.getElementById(mode);
        if (activeModeButton) {
            activeModeButton.classList.add('active');
        } else {
            // Fallback for modes not explicitly in the modeButtons array (like normal)
            document.getElementById('normal').classList.add('active');
        }
        
        // Update status display
        let modeDisplay;
        switch (mode) {
            case 'crop':
                modeDisplay = 'CROP 21:9';
                break;
            case 'force':
                modeDisplay = 'FORCE RATIO';
                break;
            case 'normal':
            default:
                modeDisplay = 'NORMAL';
                break;
        }
        document.getElementById('status').textContent = modeDisplay;
        
        // Update theme buttons
        document.querySelectorAll('.theme-btn').forEach(btn => {
            btn.classList.remove('active');
        });
        const activeThemeButton = document.querySelector(`.theme-btn[data-theme="${theme}"]`);
        if (activeThemeButton) {
            activeThemeButton.classList.add('active');
        }
        
        // Apply theme to body
        document.body.setAttribute('data-theme', theme);
        
    }).catch((error) => {
        console.error("Error retrieving storage:", error);
        // Fallback UI if storage access fails
        document.getElementById('status').textContent = 'NORMAL';
        document.body.setAttribute('data-theme', 'cyber');
    });
}

// Set mode and save to storage
function setMode(mode) {
    browser.storage.local.set({videoMode: mode}).then(() => {
        // Send message to content script
        browser.runtime.sendMessage({
            type: "SET_VIDEO_MODE",
            mode: mode
        });
        updateUI();
    }).catch(console.error);
}

// Set theme and save to storage
function setTheme(theme) {
    browser.storage.local.set({colorTheme: theme}).then(() => {
        updateUI();
    }).catch(console.error);
}

// Set up event listeners for mode buttons
// Only 'crop', 'force', and 'normal' remain
document.getElementById('crop').addEventListener('click', () => setMode('crop'));
document.getElementById('force').addEventListener('click', () => setMode('force'));
document.getElementById('normal').addEventListener('click', () => setMode('normal'));

// Set up event listeners for theme buttons
document.querySelectorAll('.theme-btn').forEach(btn => {
    btn.addEventListener('click', () => {
        const theme = btn.getAttribute('data-theme');
        setTheme(theme);
    });
});

// Initialize UI on load
document.addEventListener('DOMContentLoaded', updateUI);
