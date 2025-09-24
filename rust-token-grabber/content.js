// Content script that runs on companion-rust.facepunch.com

// Function to extract Steam ID and Token from the page
function extractRustData() {
  // Look for the script tag that contains the Steam ID and Token
  const scripts = document.querySelectorAll('script');
  
      for (let script of scripts) {
        const content = script.textContent;
        if (content.includes('ReactNativeWebView.postMessage')) {
          // Try multiple regex patterns to extract the JSON
          const patterns = [
            /postMessage\('([^']+)'\)/,  // Single quotes
            /postMessage\("([^"]+)"\)/,  // Double quotes
            /postMessage\(`([^`]+)`\)/,  // Template literals
            /postMessage\(([^)]+)\)/     // Any parentheses content
          ];

          for (const pattern of patterns) {
            const match = content.match(pattern);
            if (match) {
              try {
                // Unescape the JSON string (replace \" with ")
                const unescapedJson = match[1].replace(/\\"/g, '"');
                const data = JSON.parse(unescapedJson);
                return data;
              } catch (e) {
                // JSON parsing failed, try next pattern
              }
            }
          }
        }
      }
  
  return null;
}

// Function to send data to test server
async function sendDataToServer(data) {
  try {
    // Try to get the return URL from the current page
    const urlParams = new URLSearchParams(window.location.search);
    const returnUrl = urlParams.get('returnUrl');
    
    if (returnUrl) {
      const serverUrl = new URL(returnUrl);
      const apiUrl = `${serverUrl.origin}/api/rust-data`;
      
      const response = await fetch(apiUrl, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(data)
      });
      
      if (response.ok) {
        // Close the popup window and redirect parent to the test server
        if (window.opener) {
          window.opener.location.href = returnUrl;
          window.close();
        } else {
          window.location.href = returnUrl;
        }
      } else {
        // Server responded with error
      }
    }
  } catch (error) {
    // Error sending data to server
  }
}

// Function to check if we're on the success page
function isSuccessPage() {
  return window.location.href.includes('/app?returnUrl=') &&
         document.querySelector('script') &&
         document.querySelector('script').textContent.includes('ReactNativeWebView.postMessage');
}

// Monitor for the success page and extract data
function monitorForData() {
  if (isSuccessPage()) {
    // Wait a bit for the page to fully load
    setTimeout(() => {
      const data = extractRustData();
      if (data) {
        // Send data to background script
        try {
          chrome.runtime.sendMessage({
            type: 'RUST_DATA_EXTRACTED',
            data: data
          }, (response) => {
            if (chrome.runtime.lastError) {
              // Chrome runtime error
            }
          });
        } catch (e) {
          // Error sending message to background
        }

        // Send returnUrl along with the data so background script can handle redirect
        const urlParams = new URLSearchParams(window.location.search);
        const returnUrl = urlParams.get('returnUrl');

        if (returnUrl) {
          try {
            chrome.runtime.sendMessage({
              type: 'RUST_DATA_EXTRACTED',
              data: data,
              returnUrl: returnUrl
            }, (response) => {
              if (chrome.runtime.lastError) {
                // Chrome runtime error
              } else {
                // Close the popup window after data is sent
                window.close();
              }
            });
          } catch (e) {
            // Error sending message to background
          }
        }
      }
    }, 1000);
  }
}

// Run immediately and also on DOM changes
monitorForData();
document.addEventListener('DOMContentLoaded', monitorForData);

// Also listen for navigation changes (for SPA behavior)
let currentUrl = window.location.href;
setInterval(() => {
  if (window.location.href !== currentUrl) {
    currentUrl = window.location.href;
    monitorForData();
  }
}, 1000);
