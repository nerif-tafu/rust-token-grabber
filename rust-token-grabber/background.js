// At top of background.js
const runtimeAPI = (typeof browser !== 'undefined') ? browser : chrome;
let cachedRustData = null;

runtimeAPI.runtime.onMessage.addListener((request, sender, sendResponse) => {

  if (request.type === 'RUST_DATA_EXTRACTED' && request.data) {
    const now = new Date();
    const expiresAt = new Date(now.getTime() + (14 * 24 * 60 * 60 * 1000));

    const enhancedData = {
      ...request.data,
      createdAt: now.toISOString(),
      expiresAt: expiresAt.toISOString(),
      expiresInDays: 14
    };
    cachedRustData = enhancedData;

    // persist
    try {
      if (runtimeAPI.storage && runtimeAPI.storage.local) {
        runtimeAPI.storage.local.set({ rustData: enhancedData }).then?.(() => {
          // Data saved successfully
        }).catch?.((e) => {
          // Storage error - fallback to chrome API
        });
        // fallback for chrome callback
        if (typeof chrome !== 'undefined' && chrome.storage) {
          chrome.storage.local.set({ rustData: enhancedData }, () => {
            if (chrome.runtime.lastError) {
              // Chrome storage error
            }
          });
        }
      }
    } catch (e) {
      // Storage exception
    }
    return; // no response expected
  }

  if (request.type === 'GET_RUST_DATA') {
    if (cachedRustData) {
      // immediate reply - return data directly
      if (sendResponse) sendResponse(cachedRustData);
      return true;
    }
    // fallback to storage
    if (runtimeAPI.storage && runtimeAPI.storage.local && runtimeAPI.storage.local.get) {
      // promise style
      if (typeof browser !== 'undefined') {
        return browser.storage.local.get('rustData').then((res) => {
          return res.rustData || null;
        }).catch((err) => {
          return null;
        });
      } else {
        chrome.storage.local.get(['rustData'], (result) => {
          if (chrome.runtime.lastError) {
            sendResponse(null);
          } else {
            sendResponse(result.rustData || null);
          }
        });
        return true;
      }
    }
  }

  if (request.type === 'CLEAR_RUST_DATA') {
    cachedRustData = null;
    if (typeof browser !== 'undefined') {
      return browser.storage.local.remove('rustData').then(() => ({ success: true })).catch(() => ({ success: false }));
    } else {
      chrome.storage.local.remove(['rustData'], () => {
        sendResponse({ success: true });
      });
      return true;
    }
  }
});
