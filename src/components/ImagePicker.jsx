import { useEffect, useRef, useState } from 'react';

/**
 * ImagePicker lets users upload or paste an image. It supports multiple
 * input mechanisms: file chooser (including camera on mobile), drag
 * and drop, and paste from clipboard. It returns either a Data URL
 * for locally uploaded images or a remote URL string for network images.
 */
export default function ImagePicker({ value, onChange, placeholder }) {
  const [preview, setPreview] = useState(value || '');
  const [inputUrl, setInputUrl] = useState('');
  const [error, setError] = useState('');
  const dropRef = useRef(null);

  // Handle file to Data URL conversion
  const fileToDataUrl = (file) => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result);
      reader.onerror = reject;
      reader.readAsDataURL(file);
    });
  };

  // Process a selected file
  const handleFile = async (file) => {
    setError('');
    if (!file.type.startsWith('image/')) {
      setError('Please select an image file');
      return;
    }
    try {
      const dataUrl = await fileToDataUrl(file);
      setPreview(dataUrl);
      if (onChange) onChange({ dataUrl, url: '' });
    } catch {
      setError('Failed to read file');
    }
  };

  // Drag and drop events
  useEffect(() => {
    const el = dropRef.current;
    if (!el) return;
    const prevent = (e) => {
      e.preventDefault();
      e.stopPropagation();
    };
    const onDrop = async (e) => {
      prevent(e);
      const file = e.dataTransfer.files?.[0];
      if (file) await handleFile(file);
    };
    el.addEventListener('dragenter', prevent);
    el.addEventListener('dragover', prevent);
    el.addEventListener('drop', onDrop);
    return () => {
      el.removeEventListener('dragenter', prevent);
      el.removeEventListener('dragover', prevent);
      el.removeEventListener('drop', onDrop);
    };
  }, []);

  // Paste event for images
  useEffect(() => {
    const onPaste = async (e) => {
      const item = [...e.clipboardData.items].find((i) => i.type.startsWith('image/'));
      if (item) {
        const file = item.getAsFile();
        if (file) await handleFile(file);
      }
    };
    window.addEventListener('paste', onPaste);
    return () => window.removeEventListener('paste', onPaste);
  }, []);

  // Handle URL change
  const handleUrlSubmit = () => {
    setError('');
    if (!inputUrl) return;
    try {
      // Basic check for URL; rely on image load to validate further
      new URL(inputUrl);
    } catch {
      setError('Invalid URL');
      return;
    }
    setPreview(inputUrl);
    if (onChange) onChange({ dataUrl: '', url: inputUrl });
  };

  return (
    <div className="space-y-2">
      <input
        type="url"
        value={inputUrl}
        onChange={(e) => setInputUrl(e.target.value)}
        onBlur={handleUrlSubmit}
        placeholder={placeholder || 'Image URL (optional)'}
        className="w-full bg-zinc-900 border border-white/10 rounded-lg px-3 py-2 text-sm placeholder-zinc-500 focus:outline-none"
      />
      <div
        ref={dropRef}
        className="relative border border-dashed border-white/20 rounded-xl p-4 text-center bg-zinc-900 hover:bg-zinc-800 transition"
      >
        <div className="text-zinc-400 text-sm mb-2">
          Drag & drop, paste (⌘/Ctrl+V), or pick a file
        </div>
        <input
          type="file"
          accept="image/*"
          capture="environment"
          onChange={(e) => {
            const file = e.target.files?.[0];
            if (file) handleFile(file);
          }}
          className="text-sm"
        />
        {preview && (
          <div className="mt-3">
            {/* eslint-disable-next-line jsx-a11y/img-redundant-alt */}
            <img
              src={preview}
              alt="preview"
              className="max-h-56 mx-auto rounded-lg object-contain"
            />
          </div>
        )}
      </div>
      {error && <div className="text-red-400 text-xs">{error}</div>}
    </div>
  );
}