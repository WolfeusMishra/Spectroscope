let model;

function splitText(text) {
  const parts = [];
  const sentences = new Intl.Segmenter('en', { granularity: 'sentence' });
  for (const { segment } of sentences.segment(text)) {
    const words = segment.trim().split(/\s+/);
    let part = '';
    for (const word of words) {
      if (part && part.length + word.length > 220) {
        parts.push(part);
        part = '';
      }
      part = [part, word].filter(Boolean).join(' ');
    }
    if (part) parts.push(part);
  }
  return parts;
}

function encodeWav(chunks, rate) {
  const samples = chunks.reduce((size, chunk) => size + chunk.length, 0);
  const buffer = new ArrayBuffer(44 + samples * 2);
  const view = new DataView(buffer);
  const write = (offset, value) => view.setUint32(offset, value, true);
  const tag = (offset, value) => new Uint8Array(buffer, offset, 4).set(new TextEncoder().encode(value));
  tag(0, 'RIFF');
  write(4, buffer.byteLength - 8);
  tag(8, 'WAVE');
  tag(12, 'fmt ');
  write(16, 16);
  view.setUint16(20, 1, true);
  view.setUint16(22, 1, true);
  write(24, rate);
  write(28, rate * 2);
  view.setUint16(32, 2, true);
  view.setUint16(34, 16, true);
  tag(36, 'data');
  write(40, samples * 2);
  let offset = 44;
  for (const chunk of chunks) {
    for (const sample of chunk) {
      view.setInt16(offset, Math.round(Math.max(-1, Math.min(1, sample)) * 32767), true);
      offset += 2;
    }
  }
  return new Blob([buffer], { type: 'audio/wav' });
}

self.onmessage = async ({ data: { text, voice, speed } }) => {
  try {
    if (!model) {
      postMessage({ progress: 'Loading the Kokoro runtime…' });
      const { KokoroTTS } = await import('https://cdn.jsdelivr.net/npm/kokoro-js@1.2.1/dist/kokoro.web.js');
      postMessage({ progress: 'Connecting to the model host…' });
      model = await KokoroTTS.from_pretrained('onnx-community/Kokoro-82M-v1.0-ONNX', {
        dtype: 'q8',
        device: 'wasm',
        progress_callback: event => {
          if (event.status === 'progress' && event.file.endsWith('.onnx')) {
            postMessage({ progress: 'Downloading Kokoro · ' + Math.round(event.progress) + '%' });
          }
          if (event.status === 'done' && event.file.endsWith('.onnx')) {
            postMessage({ progress: 'Initializing the speech model…' });
          }
        }
      });
    }
    const parts = splitText(text);
    const chunks = [];
    let rate;
    for (const [index, part] of parts.entries()) {
      postMessage({ progress: 'Generating speech · ' + (index + 1) + ' of ' + parts.length });
      const audio = await model.generate(part, { voice, speed });
      rate = audio.sampling_rate;
      if (!audio.audio.length || !rate) throw new Error('Empty speech output');
      chunks.push(audio.audio);
    }
    postMessage({ wav: encodeWav(chunks, rate) });
  } catch (error) {
    postMessage({ error: error.message });
  }
};
