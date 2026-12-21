import React, { useRef, useState } from 'react';
import { Check, Film, Image as ImageIcon, Loader2, Trash2, Upload } from 'lucide-react';
import { useCms } from '../../context/CmsContext';
import { getEmbedVideoInfo, getSafeMediaUrl } from '../../utils/safeUrl';

interface MediaInputFieldProps {
  label: string;
  value: string;
  onChange: (nextUrl: string) => void;
  accept?: 'image' | 'video';
  helperText?: string;
}

export const MediaInputField: React.FC<MediaInputFieldProps> = ({
  label,
  value,
  onChange,
  accept = 'image',
  helperText,
}) => {
  const { uploadMediaFile } = useCms();
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [uploading, setUploading] = useState(false);
  const [justUploaded, setJustUploaded] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const acceptMime =
    accept === 'video'
      ? 'video/mp4,video/x-m4v,video/webm,video/quicktime,video/ogg,.mp4,.m4v,.webm,.mov,.ogv'
      : 'image/png,image/jpeg,image/webp,image/gif,image/avif,.png,.jpg,.jpeg,.webp,.gif,.avif';

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setError(null);
    setJustUploaded(false);
    setUploading(true);
    try {
      const url = await uploadMediaFile(file);
      onChange(url);
      setJustUploaded(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Upload failed.');
    } finally {
      setUploading(false);
      if (inputRef.current) inputRef.current.value = '';
    }
  };

  const safePreview = getSafeMediaUrl(value);
  const videoInfo = accept === 'video' ? getEmbedVideoInfo(value) : null;

  return (
    <div className="space-y-2">
      <label className="block text-xs font-semibold uppercase tracking-wider text-neutral-300">
        {label}
      </label>

      <div className="flex flex-col sm:flex-row gap-2.5">
        <input
          type="text"
          value={value}
          onChange={(e) => {
            setError(null);
            setJustUploaded(false);
            onChange(e.target.value);
          }}
          placeholder={
            accept === 'video'
              ? 'Paste MP4/YouTube URL or upload video...'
              : 'Paste image URL or upload image...'
          }
          className="flex-1 bg-[#0b0b0b] border border-white/15 focus:border-[#FFC928] rounded-sm px-3.5 py-2.5 text-sm text-white placeholder:text-neutral-600 focus:outline-none"
        />

        <input
          ref={inputRef}
          type="file"
          accept={acceptMime}
          onChange={handleFileChange}
          className="hidden"
        />

        <button
          type="button"
          disabled={uploading}
          onClick={() => inputRef.current?.click()}
          className="inline-flex items-center justify-center gap-2 bg-[#222222] hover:bg-[#FFC928] text-white hover:text-[#080808] border border-white/15 rounded-sm px-4 py-2.5 text-xs font-semibold uppercase tracking-wider transition-colors whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-50"
        >
          {uploading ? (
            <Loader2 className="w-4 h-4 animate-spin" />
          ) : (
            <Upload className="w-4 h-4" />
          )}
          <span>{uploading ? 'Uploading...' : `Upload ${accept}`}</span>
        </button>

        {value && (
          <button
            type="button"
            onClick={() => {
              setJustUploaded(false);
              onChange('');
            }}
            aria-label={`Clear ${label}`}
            className="inline-flex items-center justify-center bg-[#141414] hover:bg-[#D62828] text-neutral-300 hover:text-white border border-white/15 rounded-sm px-3 py-2.5 transition-colors cursor-pointer"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        )}
      </div>

      {helperText && (
        <p className="text-xs text-neutral-400">{helperText}</p>
      )}

      {justUploaded && !error && (
        <p className="inline-flex items-center gap-1.5 text-xs text-emerald-400 font-medium">
          <Check className="w-3.5 h-3.5" />
          <span>File uploaded and saved automatically.</span>
        </p>
      )}

      {error && (
        <p className="text-xs text-[#ff6b6b]" role="alert">
          {error}
        </p>
      )}

      {safePreview && accept === 'image' && (
        <div className="mt-2 inline-flex items-center gap-3 p-2 bg-[#0b0b0b] border border-white/10 rounded-sm">
          <img
            key={safePreview}
            src={safePreview}
            alt={label}
            className="w-16 h-12 object-cover rounded-sm bg-[#161616]"
            referrerPolicy="no-referrer"
          />
          <span className="text-xs text-neutral-400 truncate max-w-[240px]">
            {safePreview}
          </span>
        </div>
      )}

      {safePreview && accept === 'video' && (
        <div className="mt-2 p-2.5 bg-[#0b0b0b] border border-white/10 rounded-sm space-y-2 max-w-md">
          {videoInfo?.kind === 'direct' && (
            <video
              key={videoInfo.src}
              src={videoInfo.src}
              controls
              playsInline
              className="w-full max-h-48 rounded-sm bg-black object-contain"
            />
          )}
          <div className="flex items-center gap-2 text-xs text-neutral-300">
            <Film className="w-4 h-4 text-[#FFC928] shrink-0" />
            <span className="truncate">{safePreview}</span>
          </div>
        </div>
      )}

      {!safePreview && (
        <div className="mt-1 inline-flex items-center gap-2 text-xs text-neutral-500">
          {accept === 'video' ? (
            <Film className="w-3.5 h-3.5" />
          ) : (
            <ImageIcon className="w-3.5 h-3.5" />
          )}
          <span>No {accept} selected</span>
        </div>
      )}
    </div>
  );
};
