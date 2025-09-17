# 🔤 Font Setup Instructions

## Current Status
✅ **Fixed**: Removed broken Adobe Typekit placeholder  
✅ **Fixed**: Font loading errors resolved  
✅ **Temporary**: Using Inter font as fallback for all text  

## Required Font Setup

### 1. **Lastica Font from Fonts.com** 

**Steps:**
1. Go to [fonts.com](https://fonts.com)
2. Search for "Lastica" font
3. Purchase/license the font for web use
4. Get the CSS API link from fonts.com
5. Replace the `@font-face` declarations in `index.html` with:

```html
<!-- Replace this line in index.html -->
<link rel="stylesheet" href="YOUR_FONTS_COM_CSS_API_URL_HERE">
```

**Or download font files:**
1. Download `Lastica-Regular.woff2`, `Lastica-Regular.woff`, `Lastica-Medium.woff2`, `Lastica-Medium.woff`
2. Place them in `/public/fonts/`
3. The `@font-face` declarations in `index.html` are already set up for this

---

### 2. **Neo Tech Font from DaFont.com**

**Steps:**
1. Go to [dafont.com](https://dafont.com)
2. Search for "Neo Tech" font
3. Download the font files (usually .ttf format)
4. Convert to web formats using:
   - [FontSquirrel Webfont Generator](https://fontsquirrel.com/tools/webfont-generator)
   - Or [CloudConvert](https://cloudconvert.com/ttf-to-woff2)
5. Generate `.woff2` and `.woff` files
6. Rename to `NeoTech-Regular.woff2` and `NeoTech-Regular.woff`
7. Place them in `/public/fonts/`

**File structure should be:**
```
/public/fonts/
  ├── Lastica-Regular.woff2
  ├── Lastica-Regular.woff
  ├── Lastica-Medium.woff2
  ├── Lastica-Medium.woff
  ├── NeoTech-Regular.woff2
  └── NeoTech-Regular.woff
```

---

## Alternative: Use Similar Web Fonts

If licensing is an issue, you can replace the font references with similar web fonts:

### For Lastica (Modern Sans-Serif):
- **Poppins**: `font-family: 'Poppins', sans-serif;`
- **Work Sans**: `font-family: 'Work Sans', sans-serif;`
- **DM Sans**: `font-family: 'DM Sans', sans-serif;`

### For Neo Tech (Futuristic/Tech):
- **Orbitron**: `font-family: 'Orbitron', monospace;`
- **Exo 2**: `font-family: 'Exo 2', sans-serif;`
- **Rajdhani**: `font-family: 'Rajdhani', sans-serif;`

**To use alternatives, update the Google Fonts link in `index.html`:**
```html
<link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600&family=Poppins:wght@400;500;600&family=Orbitron:wght@400;500;600;700&display=swap" rel="stylesheet">
```

Then update the font utility classes:
```css
.font-lastica {
  font-family: 'Poppins', 'Inter', -apple-system, BlinkMacSystemFont, sans-serif;
}

.font-neo-tech {
  font-family: 'Orbitron', 'Inter', 'Courier New', monospace;
}
```

---

## Current Fallback
Right now, everything uses **Inter** font which loads correctly from Google Fonts, so the site should work without font errors.
