import { AUDIO_BYTES_BY_SLUG } from "@/generated/audio-manifest";

/** Essays renamed after recording. The MP3 keeps its old name on the CDN. */
const RECORDED_AS: Record<string, string> = {
  "zohran-mamdani-politics": "zorhan-mamdani-politics",
};

/** The name of the essay's MP3, without the extension. */
export function audioFileName(slug: string): string {
  return RECORDED_AS[slug] ?? slug;
}

export function hasAudioForSlug(slug: string): boolean {
  return Object.prototype.hasOwnProperty.call(AUDIO_BYTES_BY_SLUG, audioFileName(slug));
}

export function getAudioByteLength(slug: string): number | null {
  const size = AUDIO_BYTES_BY_SLUG[audioFileName(slug)];
  return size !== undefined && Number.isFinite(size) ? size : null;
}
