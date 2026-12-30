# Spectroscope

[Open Spectroscope](https://wolfeusmishra.github.io/Spectroscope/)

Enter up to 2,000 characters. Choose a voice, adjust speed and press Speak. Pause, resume or stop playback. The bars animate during speech.

Lyra defaults to Heart, an American English voice. Bella and Emma are also available. These voices use [Kokoro-82M](https://huggingface.co/hexgrad/Kokoro-82M) with [Kokoro.js](https://github.com/hexgrad/kokoro/tree/main/kokoro.js) and the [quantized ONNX model](https://huggingface.co/onnx-community/Kokoro-82M-v1.0-ONNX). A browser worker runs inference on your device. First use downloads the approximately 92 MB model and supporting files from Hugging Face and jsDelivr. The app keeps the latest WAV for replay or download until you change the text, voice or speed.

Browser voices use Web Speech synthesis. Pitch and word events are available for supported browser voices. A remote voice provider may receive the text.

To run locally, use `python3 -m http.server 8000 --bind 127.0.0.1` in the repository and visit http://127.0.0.1:8000.

## Integration

When the selected voice reports word boundaries, the text field emits a bubbling `spectroscope:word` event with `charIndex`, `charLength`, `elapsedTime` in seconds and the word starting at that position. Some voices omit these events. Word timing alone cannot identify individual mouth shapes for lip sync.
