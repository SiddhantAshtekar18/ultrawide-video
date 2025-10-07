
# Ultrawide Video Extension

This extension allows applying custom ultrawide aspect ratios to videos in your browser.

## Environment Requirements

- **Python 3** (version 3.6 or newer recommended)  
- OS: Any that supports Python 3 (Windows, macOS, Linux)  
- Python executable must be in your system's PATH  

## Build Instructions

1. Open a terminal and navigate to the source directory:

   ```bash
   cd /path/to/ultrawide-video-extension-V2
   ```

2. Run the build script:

   ```bash
   python3 build_manifest.py
   ```

### What the script does

- Reads `manifest.base.json`  
- Generates `manifest.json` dynamically (Manifest V2 by default)  
- Packages all source files into `ultrawide-video.xpi`

### Expected Output

```
⚡ Using Manifest V2
✅ Generated manifest.json (version 2)
📦 Successfully created ultrawide-video.xpi. Try installing this XPI.
```

## Output

The generated `ultrawide-video.xpi` will appear in the root directory and is ready for installation or submission.
