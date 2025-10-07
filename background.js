// Background script to handle extension initialization and messaging

// Listen for messages from popup
browser.runtime.onMessage.addListener((message, sender, sendResponse) => {
    if (message.type === "SET_VIDEO_MODE") {
        // Forward the message to the active tab's content script
        browser.tabs.query({active: true, currentWindow: true}).then((tabs) => {
            if (tabs[0]) {
                browser.tabs.sendMessage(tabs[0].id, message).catch(() => {
                    // If content script isn't loaded, inject it and then send message
                    browser.tabs.executeScript(tabs[0].id, {
                        file: "content.js"
                    }).then(() => {
                        browser.tabs.sendMessage(tabs[0].id, message).catch(console.error);
                    }).catch(console.error);
                });
            }
        }).catch(console.error);
    }
    return true;
});
