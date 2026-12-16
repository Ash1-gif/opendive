# OpenDive illustrated demos

These two animations use fictional screens and sample data. The Amazon example shows a scripted order lookup and a simulated response in the bar. No order was placed. The music player receives the key names returned by OpenDive’s English local command parser. The soundtrack and artwork were created for these examples. They do not measure performance.

To render on Windows, install the project dependencies, FFmpeg and the Microsoft Zira desktop voice. Choose a dedicated temporary directory and run these commands from the repository root in PowerShell.

```powershell
./demo/showcase/voice.ps1
node scripts/start.js demo/showcase/render.cjs
node demo/showcase/finish.cjs
npm run demo-previews
```

The renderer writes silent video and stills to the temporary directory. The finishing script adds the synthetic commands and original music, then generates the MP4s, clean posters and README loop under `docs/demo`. The captions live in the two matching VTT files. Only user commands are spoken. Responses are displayed as text.
