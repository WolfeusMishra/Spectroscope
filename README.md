# Spectroscope

[Open Spectroscope](https://wolfeusmishra.github.io/Spectroscope/)

Enter up to 2,000 characters. Select a voice, set speed and pitch, then press Speak. Pause, resume or stop playback. The bars animate during speech. Voice availability and pause support depend on your browser and operating system.

Spectroscope uses Web Speech synthesis without a backend. Local and remote labels come from the browser. A remote provider may receive the text. Audio plays through your device.

To run locally, use `python3 -m http.server 8000 --bind 127.0.0.1` in the repository and visit http://127.0.0.1:8000.

## Integration

When the selected voice reports word boundaries, the text field emits a bubbling `spectroscope:word` event with `charIndex`, `charLength`, `elapsedTime` in seconds and the word starting at that position. Some voices omit these events. Word timing alone cannot identify individual mouth shapes for lip sync.
