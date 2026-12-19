import {
  ALL_FORMATS,
  BlobSource,
  BufferTarget,
  Conversion,
  Input,
  Mp4OutputFormat,
  Output,
  Quality,
} from "mediabunny";

type Profile = {
  quantizer: number;
  bitrate: number;
  hardware: "prefer-hardware" | "no-preference";
  width?: number;
  height?: number;
  audioBitrate: number;
};

function evenFit(width: number, height: number, maxW: number, maxH: number) {
  const scale = Math.min(1, maxW / width, maxH / height);
  let w = Math.max(2, Math.round(width * scale));
  let h = Math.max(2, Math.round(height * scale));
  w -= w % 2;
  h -= h % 2;
  return { w: Math.max(2, w), h: Math.max(2, h) };
}

async function hardwareEncoder(width: number, height: number, bitrate: number, fps: number) {
  if (typeof VideoEncoder === "undefined") return false;
  try {
    const result = await VideoEncoder.isConfigSupported({
      codec: "avc1.640033",
      width,
      height,
      bitrate,
      framerate: fps,
      hardwareAcceleration: "prefer-hardware",
      avc: { format: "annexb" },
    });
    return Boolean(result.supported);
  } catch {
    return false;
  }
}

async function encodeProfile(videoBits: number, width: number, height: number, fps: number): Promise<Profile> {
  const cores = navigator.hardwareConcurrency || 4;
  const memory = (navigator as Navigator & { deviceMemory?: number }).deviceMemory;
  const lowMemory = memory !== undefined && memory <= 4;
  const full = evenFit(width, height, width, height);
  const hd = evenFit(width, height, 1920, 1080);
  const sd = evenFit(width, height, 1280, 720);
  const atFull = await hardwareEncoder(full.w, full.h, Math.min(videoBits, 20_000_000), fps);
  if (atFull) {
    return {
      quantizer: 18,
      bitrate: videoBits,
      hardware: "prefer-hardware",
      audioBitrate: 320_000,
    };
  }
  const atHd = await hardwareEncoder(hd.w, hd.h, 12_000_000, fps);
  if (atHd) {
    return {
      quantizer: 20,
      bitrate: Math.min(videoBits, 20_000_000),
      hardware: "prefer-hardware",
      width: hd.w,
      height: hd.h,
      audioBitrate: 256_000,
    };
  }
  if (cores >= 8 && !lowMemory) {
    return {
      quantizer: 20,
      bitrate: Math.min(videoBits, 28_000_000),
      hardware: "no-preference",
      audioBitrate: 320_000,
    };
  }
  if (cores >= 4 && !lowMemory) {
    return {
      quantizer: 24,
      bitrate: Math.min(videoBits, 12_000_000),
      hardware: "no-preference",
      width: hd.w,
      height: hd.h,
      audioBitrate: 256_000,
    };
  }
  return {
    quantizer: 28,
    bitrate: Math.min(videoBits, 8_000_000),
    hardware: "no-preference",
    width: sd.w,
    height: sd.h,
    audioBitrate: 192_000,
  };
}

export async function webmToMp4(blob: Blob, videoBits: number, fps: number): Promise<Blob | null> {
  const input = new Input({
    formats: ALL_FORMATS,
    source: new BlobSource(blob),
  });
  const track = await input.getPrimaryVideoTrack();
  const audioIn = await input.getPrimaryAudioTrack();
  const profile = await encodeProfile(videoBits, track?.displayWidth || 960, track?.displayHeight || 544, fps);
  const target = new BufferTarget();
  const output = new Output({
    format: new Mp4OutputFormat({ fastStart: "in-memory" }),
    target,
  });
  const conversion = await Conversion.init({
    input,
    output,
    showWarnings: false,
    video: {
      codec: "avc",
      forceTranscode: true,
      frameRate: fps,
      hardwareAcceleration: profile.hardware,
      quality: new Quality({ quantizer: profile.quantizer, bitrate: Math.max(8_000_000, profile.bitrate) }),
      ...(profile.width && profile.height ? { width: profile.width, height: profile.height, fit: "contain" as const } : {}),
    },
    audio: {
      codec: "aac",
      forceTranscode: true,
      quality: new Quality({ bitrate: profile.audioBitrate }),
    },
  });
  if (!conversion.isValid || !conversion.utilizedTracks.some((item) => item.isVideoTrack())) return null;
  if (audioIn && !conversion.utilizedTracks.some((item) => item.isAudioTrack())) return null;
  await conversion.execute();
  if (!target.buffer) return null;
  return new Blob([target.buffer], { type: "video/mp4" });
}
