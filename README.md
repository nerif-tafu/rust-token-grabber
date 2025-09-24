# Rust+ Token Grabber

A Firefox extension that extracts Steam ID and authentication tokens from the Rust+ companion website.

## What it does

This extension automatically grabs your Steam ID and token when you log into the Rust+ companion site. It's useful for developers who need to access Rust+ API data programmatically.

## Dev Installation

1. Download or clone this repository
2. Open Firefox and go to `about:debugging`
3. Click "This Firefox" → "Load Temporary Add-on"
4. Select the `manifest.json` file from this project
5. The extension will be loaded and ready to use

## Usage

### Test Server (showcase)

1. Install Node.js dependencies:
   ```bash
   cd test-server
   npm install
   ```

2. Start the test server:
   ```bash
   npm start
   ```

3. Open `http://localhost:9999` in Firefox
4. Click "Fetch Rust+ Data" to test the extension
5. Complete Steam login when prompted
6. Data will appear automatically

### Using the Extension in Your Own Project

The extension provides a reusable module (`fetch-rustplus-data.js`) with two main functions:

```javascript
import { fetchRustPlusData, getStoredRustPlusData } from './fetch-rustplus-data.js';

// Get fresh data (opens Steam login)
const freshData = await fetchRustPlusData();

// Get previously stored data (no login required)
const storedData = await getStoredRustPlusData();
```

## How it works

1. Extension monitors the Rust+ companion site
2. When you complete Steam login, it extracts the token data
3. Data is stored locally in the extension
4. Your web page can retrieve this data via the provided module

## Files

- `manifest.json` - Extension configuration
- `content.js` - Runs on Rust+ site, extracts data
- `background.js` - Handles data storage and communication
- `injected.js` - Bridge between web pages and extension
- `fetch-rustplus-data.js` - Reusable module for web pages
- `test-server/` - Simple test server for development

## Data Format

The extension returns data in this format:

```json
{
  "SteamId": "1234567890",
  "Token": "dsfgjisdfg43590gm9jgw9j...",
  "createdAt": "2025-09-23T22:56:47.298Z",
  "expiresAt": "2025-10-07T22:56:47.298Z",
  "expiresInDays": 14
}
```