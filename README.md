# Noizora

**Every sound tells a story.**

Noizora is a free appliance sound diagnosis website for washing machines and air conditioners. The site provides appliance-specific guidance and embeds the existing Streamlit diagnostic tools; it does not rebuild or modify those tools.

## Configure the diagnostic tools

Set the deployed Streamlit URLs in `assets/config.js`:

```js
window.NOIZORA_CONFIG = {
  washerUrl: "https://YOUR-WASHER-APP.streamlit.app",
  airConditionerUrl: "https://YOUR-AIR-CONDITIONER-APP.streamlit.app"
};
```

The selector loads only the currently selected app in the iframe. Ensure each Streamlit deployment permits embedding and is publicly accessible.

## Site structure

- `/` — appliance selector and overview
- `/washing-machine-noise-diagnosis/` — washing-machine guide and tool
- `/air-conditioner-noise-diagnosis/` — air-conditioner guide and tool
- `/how-it-works/`
- `/about/`

Static HTML/CSS/JS; deploy directly to Vercel. No build step required.
