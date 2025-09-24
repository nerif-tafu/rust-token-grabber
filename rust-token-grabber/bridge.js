// injected.js - robust variant (paste into your extension and reload it)
(function () {
  const runtime = (typeof browser !== 'undefined') ? browser.runtime : chrome.runtime;

  // quick sanity marker so page can check if injection happened
  window.__RUST_TOKEN_GRABBER_INJECTED__ = true;

  window.addEventListener('message', async (event) => {
    if (!event.data || !event.data.type) return;

    if (event.data.type === 'GET_RUST_DATA') {
      try {
        // call extension background and wait for a response (browser returns a Promise, chrome uses callback)
        if (runtime && runtime.sendMessage) {
          // Support both browser and chrome APIs:
          if (typeof runtime.sendMessage === 'function') {
            // If browser runtime (promise)
            if (typeof browser !== 'undefined' && browser.runtime && browser.runtime.sendMessage) {
              try {
                const response = await browser.runtime.sendMessage({ type: 'GET_RUST_DATA' });
                window.postMessage({ type: 'RUST_DATA_RESPONSE', data: response }, '*');
              } catch (err) {
                window.postMessage({ type: 'RUST_DATA_RESPONSE', data: { success: false, error: String(err) } }, '*');
              }
            } else {
              // chrome.runtime.sendMessage callback-style
              chrome.runtime.sendMessage({ type: 'GET_RUST_DATA' }, (response) => {
                if (chrome.runtime.lastError) {
                  window.postMessage({ type: 'RUST_DATA_RESPONSE', data: { success: false, error: chrome.runtime.lastError.message } }, '*');
                } else {
                  window.postMessage({ type: 'RUST_DATA_RESPONSE', data: response }, '*');
                }
              });
            }
          }
        } else {
          window.postMessage({ type: 'RUST_DATA_RESPONSE', data: null }, '*');
        }
      } catch (err) {
        window.postMessage({ type: 'RUST_DATA_RESPONSE', data: { success: false, error: String(err) } }, '*');
      }
    } else if (event.data.type === 'CLEAR_RUST_DATA') {
      try {
        if (typeof browser !== 'undefined' && browser.runtime && browser.runtime.sendMessage) {
          const r = await browser.runtime.sendMessage({ type: 'CLEAR_RUST_DATA' });
          window.postMessage({ type: 'RUST_DATA_RESPONSE', data: r }, '*');
        } else {
          chrome.runtime.sendMessage({ type: 'CLEAR_RUST_DATA' }, (response) => {
            if (chrome.runtime.lastError) {
              window.postMessage({ type: 'RUST_DATA_RESPONSE', data: { success: false, error: chrome.runtime.lastError.message } }, '*');
            } else {
              window.postMessage({ type: 'RUST_DATA_RESPONSE', data: response }, '*');
            }
          });
        }
      } catch (err) {
        window.postMessage({ type: 'RUST_DATA_RESPONSE', data: { success: false, error: String(err) } }, '*');
      }
    }
  });
})();
