import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { AudioLines, ChevronUp, Flag, ImageDown, Minus, Monitor, Power, Volume2, VolumeX, X } from "lucide-react";
import { paintCrt, startCrt, startEnhance, type EnhanceControl, type PictureGrade } from "@/lib/frame-enhance";
import { CONNECT_CHIME } from "@/lib/connect-chime";
import { ENTER_MENU } from "@/lib/enter-menu";
import { AUDIO_SWAP } from "@/lib/audio-swap";
import { CURSOR_CLICK } from "@/lib/cursor-click";
import { UPSCALE } from "@/lib/upscale";
import { MIX_ON } from "@/lib/mix-on";
import { MIX_OFF } from "@/lib/mix-off";
import { REC_START } from "@/lib/rec-start";
import { REC_STOP } from "@/lib/rec-stop";
import { SHUTTER } from "@/lib/shutter";
import { MUTE } from "@/lib/mute";
import { UNMUTE } from "@/lib/unmute";
import { START_STREAM } from "@/lib/start-stream";
import { THEME_SWAP } from "@/lib/theme-swap";
import { PANEL_OPEN } from "@/lib/panel-open";
import { PANEL_CLOSE } from "@/lib/panel-close";
import { SONIC_RING } from "@/lib/sonic-ring";
import { TROPHY } from "@/lib/trophy";
import { GLASS_KNOCK } from "@/lib/glass-knock";
import { NOTIFY_BEEP } from "@/lib/notify-beep";
import { TEXT_INPUT } from "@/lib/text-input";
import { SLIDER_LEVEL } from "@/lib/slider-level";
import { BOOT_READY } from "@/lib/boot-ready";
import { webmToMp4 } from "@/lib/to-mp4";
import { WaveField, type WaveTheme } from "@/components/wave-field";
import vitaLogo from "../assets/vita-logo.png";
import vitaWordmark from "../assets/vita-dock-wordmark.png";
import usbCable from "../assets/usb-cable.png";
import vitaInterrupted from "../assets/vita-interrupted.png";
import mixOn from "../assets/mix-on.png";
import recordFolder from "../assets/record-folder.png";
import screenshotCamera from "../assets/screenshot-camera.png";

type Fit = "contain" | "cover" | "integer";
type Crt = "off" | "scan" | "slot" | "shadow";
type Aspect = "16:9" | "4:3";
type Upscale = "off" | "720" | "1080" | "1440";
type RecordSize = "match" | Upscale;
type Grade = PictureGrade;
type Theme = "default" | "sonic" | WaveTheme;
type AudioRoute = "usb" | "aux";
type Capture = "hd30" | "sd60" | "plugin";
type Range = "full" | "limited";

type Prefs = {
  deviceId: string | null;
  fit: Fit;
  pinHud: boolean;
  seen: boolean;
  locked: boolean;
  upscale: Upscale;
  grade: Grade;
  volume: number;
  muted: boolean;
  chime: boolean;
  theme: Theme;
  themeVersion: number;
  audioRoute: AudioRoute;
  auxId: string | null;
  syncMs: number;
  mix: boolean;
  recordDir: string | null;
  shotDir: string | null;
  capture: Capture;
  range: Range;
  crt: Crt;
  aspect: Aspect;
  colorblind: boolean;
  captureFilters: boolean;
  recordSize: RecordSize;
};

type Meta = {
  label: string;
  width: number;
  height: number;
};

const KEY = "vita-dock-v1";
const VITA_RE = /vita|playstation|\budcd\b|pstv|ps\s?tv/i;
const BUILTIN_RE =
  /integrated|facetime|built-in|built in|webcam|truevision|lenovo|surface camera|ir camera|hd camera/i;
const BUILTIN_AUDIO_RE =
  /realtek|amd audio|microphone array|built-in|built in|nahimic|steam streaming|virtual cable|xbox|nvidia broadcast/i;

const DEFAULT_GRADE: Grade = { brightness: 0, contrast: 0, saturation: 0, sharpness: 0 };

function clampGrade(value: unknown, min: number, max: number): number {
  return typeof value === "number" && value >= min && value <= max ? value : 0;
}

function gradeIsDefault(grade: Grade): boolean {
  return grade.brightness === 0 && grade.contrast === 0 && grade.saturation === 0 && grade.sharpness === 0;
}

function readGrade(value: unknown): Grade {
  const grade = value && typeof value === "object" ? (value as Partial<Grade>) : {};
  return {
    brightness: clampGrade(grade.brightness, -100, 100),
    contrast: clampGrade(grade.contrast, -100, 100),
    saturation: clampGrade(grade.saturation, -100, 100),
    sharpness: clampGrade(grade.sharpness, 0, 100),
  };
}

function readUpscale(value: unknown): Upscale {
  if (value === "720" || value === "1080" || value === "1440" || value === "off") return value;
  return value === true ? "1080" : "off";
}

const DEFAULT_PREFS: Prefs = {
  deviceId: null,
  fit: "contain",
  pinHud: false,
  seen: false,
  locked: false,
  upscale: "off",
  grade: DEFAULT_GRADE,
  volume: 0.8,
  muted: false,
  chime: true,
  theme: "ps4",
  themeVersion: 2,
  audioRoute: "usb",
  auxId: null,
  syncMs: 0,
  mix: false,
  recordDir: null,
  shotDir: null,
  capture: "hd30",
  range: "full",
  crt: "off",
  aspect: "16:9",
  colorblind: false,
  captureFilters: true,
  recordSize: "match",
};

function sonicUnlocked(): boolean {
  try {
    localStorage.removeItem("vita-dock-sonic");
    return localStorage.getItem("vita-dock-sonic-ring") === "1";
  } catch {
    return false;
  }
}

function staticUnlocked(): boolean {
  try {
    return localStorage.getItem("vita-dock-static") === "1";
  } catch {
    return false;
  }
}

function normalizePrefs(p: Partial<Prefs>): Prefs {
  const fit: Fit = p.fit === "cover" || p.fit === "integer" || p.fit === "contain" ? p.fit : "contain";
  const theme: Theme =
    p.themeVersion === 2 &&
    (p.theme === "default" ||
      p.theme === "ps1" ||
      p.theme === "ps2" ||
      p.theme === "ps4" ||
      p.theme === "ps3" ||
      p.theme === "ps5" ||
      p.theme === "vita" ||
      p.theme === "psp" ||
      (p.theme === "sonic" && sonicUnlocked()) ||
      (p.theme === "static" && staticUnlocked()))
      ? p.theme
      : "ps4";
  const recordDir = typeof p.recordDir === "string" ? p.recordDir.trim() : "";
  const shotDir = typeof p.shotDir === "string" ? p.shotDir.trim() : "";
  return {
    deviceId: typeof p.deviceId === "string" ? p.deviceId : null,
    fit,
    pinHud: Boolean(p.pinHud),
    seen: Boolean(p.seen),
    locked: Boolean(p.locked),
    upscale: readUpscale(p.upscale),
    grade: readGrade(p.grade),
    volume: typeof p.volume === "number" && p.volume >= 0 && p.volume <= 1 ? p.volume : 0.8,
    muted: Boolean(p.muted),
    chime: p.chime !== false,
    theme,
    themeVersion: 2,
    audioRoute: p.audioRoute === "aux" ? "aux" : "usb",
    auxId: typeof p.auxId === "string" ? p.auxId : null,
    syncMs: typeof p.syncMs === "number" && p.syncMs >= -300 && p.syncMs <= 300 ? p.syncMs : 0,
    mix: p.mix === true,
    recordDir: recordDir.length > 0 && recordDir.length < 300 ? recordDir : null,
    shotDir: shotDir.length > 0 && shotDir.length < 300 ? shotDir : null,
    capture: p.capture === "sd60" ? "sd60" : "hd30",
    range: p.range === "limited" ? "limited" : "full",
    crt: p.crt === "scan" || p.crt === "slot" || p.crt === "shadow" ? p.crt : "off",
    aspect: p.aspect === "4:3" ? "4:3" : "16:9",
    colorblind: p.colorblind === true,
    captureFilters: p.captureFilters !== false,
    recordSize: p.recordSize === "off" || p.recordSize === "720" || p.recordSize === "1080" || p.recordSize === "1440" ? p.recordSize : "match",
  };
}

function loadPrefs(): Prefs {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return DEFAULT_PREFS;
    return normalizePrefs(JSON.parse(raw) as Partial<Prefs>);
  } catch {
    return DEFAULT_PREFS;
  }
}

type DisplayMode = "window" | "borderless" | "exclusive";

type DockDisplay = {
  id: number;
  label: string;
  width: number;
  height: number;
  primary: boolean;
};

type DesktopBridge = {
  setDisplayMode: (mode: DisplayMode) => Promise<DisplayMode>;
  openExternal: (url: string) => Promise<void>;
  minimize: () => void;
  close: () => void;
  saveClip?: (name: string, data: Uint8Array, dir?: string) => Promise<string>;
  saveShot?: (name: string, data: Uint8Array, dir?: string) => Promise<string>;
  openFolder?: (kind: "recordings" | "screenshots", dir?: string) => Promise<string>;
  ensureFolders?: (recordDir: string, shotDir: string) => Promise<void>;
  pickFolder?: () => Promise<string>;
  checkUpdate?: () => Promise<"current" | "newer" | "unknown">;
  trayStatus?: () => Promise<{ asked: boolean; enabled: boolean; displayId?: number | null }>;
  setTrayDock?: (enabled: boolean) => Promise<{ asked: boolean; enabled: boolean; displayId?: number | null }>;
  quit?: () => Promise<void>;
  reveal?: () => Promise<boolean>;
  projectorMenu?: () => void;
  sendProjectorFrame?: (data: Uint8Array) => void;
  listDisplays?: () => Promise<DockDisplay[]>;
  openProjector?: (id: number) => Promise<boolean>;
  closeProjector?: () => Promise<boolean>;
  setBootDisplay?: (id: number | null) => Promise<number | null>;
  onDisplays?: (callback: (list: DockDisplay[]) => void) => () => void;
  onProjector?: (callback: (active: boolean) => void) => () => void;
  onDisplayMode?: (cb: (mode: DisplayMode) => void) => () => void;
  onVitaArrive?: (callback: () => void) => () => void;
  audible?: () => Promise<boolean>;
  onAudible?: (callback: (on: boolean) => void) => () => void;
  platform?: string;
};

function desktopBridge(): DesktopBridge | null {
  if (typeof window === "undefined") return null;
  const host = window as Window & { vitaDock?: DesktopBridge };
  return host.vitaDock ?? null;
}

function onLinux() {
  return desktopBridge()?.platform === "linux";
}

let systemSounds = true;
let traySilent = false;

function setSystemSounds(on: boolean) {
  systemSounds = on;
}

const sfx = new Map<string, HTMLAudioElement>();

function clipFor(src: string) {
  let clip = sfx.get(src);
  if (!clip) {
    clip = new Audio(src);
    clip.preload = "auto";
    sfx.set(src, clip);
  }
  return clip;
}

function warmSounds() {
  const clips = [
    CONNECT_CHIME,
    ENTER_MENU,
    AUDIO_SWAP,
    CURSOR_CLICK,
    UPSCALE,
    MIX_ON,
    MIX_OFF,
    REC_START,
    REC_STOP,
    SHUTTER,
    MUTE,
    UNMUTE,
    START_STREAM,
    THEME_SWAP,
    PANEL_OPEN,
    PANEL_CLOSE,
    GLASS_KNOCK,
    NOTIFY_BEEP,
    TEXT_INPUT,
    SLIDER_LEVEL,
  ].map((src) => {
    const clip = clipFor(src);
    return new Promise<void>((resolve) => {
      let settled = false;
      const finish = () => {
        if (settled) return;
        settled = true;
        clip.pause();
        try {
          clip.currentTime = 0;
        } catch {
          /* not seekable yet */
        }
        clip.muted = false;
        resolve();
      };
      clip.muted = true;
      clip.volume = 0;
      const played = clip.play();
      if (!played) {
        finish();
        return;
      }
      void played.then(finish).catch(finish);
      window.setTimeout(finish, 2500);
    });
  });
  return Promise.all(clips);
}

function playClip(src: string, volume: number) {
  if (!systemSounds || traySilent) return;
  const clip = clipFor(src);
  clip.volume = volume;
  if (clip.readyState >= 1) {
    try {
      clip.currentTime = 0;
    } catch {
      /* the clip is not seekable yet */
    }
  }
  void clip.play().catch(() => {});
}

function openGithub(url: string) {
  const bridge = desktopBridge();
  if (bridge) void bridge.openExternal(url);
  else window.open(url, "_blank", "noopener");
}

function playBootReady() {
  if (!systemSounds || traySilent) return Promise.resolve(false);
  const clip = clipFor(BOOT_READY);
  clip.volume = 1;
  if (clip.readyState >= 1) {
    try {
      clip.currentTime = 0;
    } catch {
      /* the clip is not seekable yet */
    }
  }
  const played = clip.play();
  if (!played) return Promise.resolve(false);
  return played.then(() => true).catch(() => false);
}

function playConnectChime() {
  playClip(CONNECT_CHIME, 0.51);
}

let signalLostAt = 0;
function playSignalLost() {
  if (!systemSounds) return;
  const now = Date.now();
  if (now - signalLostAt < 2500) return;
  signalLostAt = now;
  playClip(NOTIFY_BEEP, 0.13);
}

function playEnterMenu() {
  playClip(ENTER_MENU, 1);
}

function playAudioSwap() {
  playClip(AUDIO_SWAP, 1);
}

function playCursor() {
  playClip(CURSOR_CLICK, 0.9);
}

function playRing() {
  const clip = clipFor(SONIC_RING);
  clip.volume = 0.1;
  try {
    clip.currentTime = 0;
  } catch {
    /* not seekable yet */
  }
  void clip.play().catch(() => {});
}

function playTrophy() {
  const clip = clipFor(TROPHY);
  clip.volume = 0.12;
  try {
    clip.currentTime = 0;
  } catch {
    /* not seekable yet */
  }
  void clip.play().catch(() => {});
}

function playUpscale() {
  playClip(UPSCALE, 1);
}

function playPanelOpen() {
  playClip(PANEL_OPEN, 0.72);
}

function playPanelClose() {
  playClip(PANEL_CLOSE, 0.72);
}

function playMixOn() {
  playClip(MIX_ON, 0.11);
}

function playMixOff() {
  playClip(MIX_OFF, 0.97);
}

function playRecStart() {
  playClip(REC_START, 0.11);
}

function playRecStop() {
  playClip(REC_STOP, 0.1);
}

function playShutter() {
  playClip(SHUTTER, 0.85);
}

function playMute() {
  playClip(MUTE, 1);
}

function playUnmute() {
  playClip(UNMUTE, 1);
}

function playStartStream() {
  playClip(START_STREAM, 1);
}

function playTheme() {
  playClip(THEME_SWAP, 1);
}

function playScroll() {
  playClip(TEXT_INPUT, 0.95);
}

function playSelect() {
  playClip(SLIDER_LEVEL, 0.76);
}

function playGlass() {
  playClip(GLASS_KNOCK, 0.1);
}

function playNotify() {
  playClip(NOTIFY_BEEP, 0.13);
}

function isMode(value: string): value is DisplayMode {
  return value === "window" || value === "borderless" || value === "exclusive";
}

function clipMime(hasAudio: boolean) {
  const types = hasAudio
    ? ["video/webm;codecs=vp9,opus", "video/webm;codecs=vp8,opus", "video/webm"]
    : ["video/webm;codecs=vp9", "video/webm;codecs=vp8", "video/webm"];
  return types.find((type) => typeof MediaRecorder !== "undefined" && MediaRecorder.isTypeSupported(type)) ?? "";
}

function clipStamp() {
  const now = new Date();
  const part = (value: number) => String(value).padStart(2, "0");
  return `${now.getFullYear()}${part(now.getMonth() + 1)}${part(now.getDate())}-${part(now.getHours())}${part(now.getMinutes())}${part(now.getSeconds())}`;
}

function clock(seconds: number) {
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  return `${mins}:${String(secs).padStart(2, "0")}`;
}

function isBuiltinAudio(label: string): boolean {
  return BUILTIN_AUDIO_RE.test(label) && !VITA_RE.test(label);
}

function pickAudio(
  inputs: MediaDeviceInfo[],
  groupId: string | undefined,
  videoLabel: string,
): MediaDeviceInfo | undefined {
  const byGroup = inputs.find((device) => groupId && device.groupId === groupId);
  if (byGroup) return byGroup;
  const named = inputs.find((device) => device.label && VITA_RE.test(device.label));
  if (named) return named;
  const external = inputs.filter((device) => device.deviceId && !isBuiltinAudio(device.label || ""));
  const token = videoLabel
    .toLowerCase()
    .split(/\s+/)
    .find((word) => word.length > 3 && !["camera", "video", "device", "usb"].includes(word));
  if (token) {
    const shared = external.find((device) => (device.label || "").toLowerCase().includes(token));
    if (shared) return shared;
  }
  return external.length === 1 ? external[0] : undefined;
}

function isVitaAudio(device: MediaDeviceInfo, groupId: string | undefined): boolean {
  if (groupId && device.groupId === groupId) return true;
  return VITA_RE.test(device.label || "");
}

function auxRank(label: string): number {
  if (/line[\s-]?in|\baux\b/i.test(label)) return 0;
  if (/headset|headphone/i.test(label)) return 1;
  if (/microphone|\bmic\b/i.test(label) && !/array/i.test(label)) return 2;
  return 3;
}

function auxInputs(inputs: MediaDeviceInfo[], groupId: string | undefined): MediaDeviceInfo[] {
  return inputs
    .filter((device) => device.deviceId && !isVitaAudio(device, groupId))
    .sort((a, b) => auxRank(a.label || "") - auxRank(b.label || "") || (a.label || "").localeCompare(b.label || ""));
}

function pickAux(
  inputs: MediaDeviceInfo[],
  groupId: string | undefined,
  savedId: string | null,
): MediaDeviceInfo | undefined {
  const list = auxInputs(inputs, groupId);
  return list.find((device) => device.deviceId === savedId) ?? list[0];
}

function isBuiltin(label: string): boolean {
  return BUILTIN_RE.test(label) && !VITA_RE.test(label);
}

function isDenied(error: unknown): boolean {
  return (
    error instanceof DOMException &&
    (error.name === "NotAllowedError" || error.name === "SecurityError")
  );
}

function isMissing(error: unknown): boolean {
  return (
    error instanceof DOMException &&
    (error.name === "NotFoundError" || error.name === "OverconstrainedError")
  );
}

function policyBlocked(error: unknown): boolean {
  const msg = error instanceof Error ? error.message : "";
  return /policy|cross-origin|embedded|permission policy/i.test(msg);
}

function chooseId(
  cams: MediaDeviceInfo[],
  prefs: Prefs,
  _gesture: boolean,
  forceId?: string,
): string | null {
  if (forceId && cams.some((c) => c.deviceId === forceId)) return forceId;
  const saved = prefs.deviceId
    ? cams.find((c) => c.deviceId === prefs.deviceId && c.label && !isBuiltin(c.label))
    : undefined;
  const vita = cams.find((c) => c.label && VITA_RE.test(c.label));
  if (saved && (prefs.locked || prefs.seen)) return saved.deviceId;
  if (vita) return vita.deviceId;
  const external = cams.filter((c) => c.deviceId && c.label && !isBuiltin(c.label));
  if (external.length === 1) return external[0].deviceId;
  return null;
}

async function listCams(): Promise<MediaDeviceInfo[]> {
  const all = await navigator.mediaDevices.enumerateDevices();
  return all.filter((d) => d.kind === "videoinput");
}

function matchesCapture(settings: MediaTrackSettings, capture: Capture): boolean {
  const width = settings.width ?? 0;
  const height = settings.height ?? 0;
  const fps = settings.frameRate ?? 0;
  if (capture === "sd60") return width >= 800 && width <= 896 && height >= 450 && height <= 504 && fps >= 50;
  if (capture === "hd30") return width >= 900 && fps > 0 && fps <= 40;
  return true;
}

async function openExact(deviceId: string, capture: Capture): Promise<MediaStream> {
  const id = { deviceId: { exact: deviceId } };
  const locked: MediaTrackConstraints[] =
    capture === "sd60"
      ? [
          { ...id, resizeMode: "none", width: { exact: 864 }, height: { exact: 488 }, frameRate: { exact: 60 } },
          { ...id, resizeMode: "none", width: { exact: 864 }, height: { exact: 488 }, frameRate: { min: 55, ideal: 60 } },
          { ...id, width: { exact: 864 }, height: { exact: 488 }, frameRate: { min: 55, ideal: 60 } },
        ]
      : capture === "plugin"
        ? [id]
        : [
            { ...id, resizeMode: "none", width: { exact: 960 }, height: { exact: 544 }, frameRate: { exact: 30 } },
            { ...id, resizeMode: "none", width: { exact: 960 }, height: { exact: 544 }, frameRate: { min: 24, max: 35, ideal: 30 } },
            { ...id, width: { min: 900, max: 980 }, height: { min: 500, max: 560 }, frameRate: { max: 35, ideal: 30 } },
          ];
  let last: unknown;
  for (const constraints of locked) {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: false, video: constraints });
      const track = stream.getVideoTracks()[0];
      if (track && matchesCapture(track.getSettings(), capture)) return stream;
      stream.getTracks().forEach((track) => track.stop());
      last = new Error(
        capture === "sd60" ? "The Vita did not switch to 864×488 at 60." : "The Vita did not switch to 960×544 at 30.",
      );
    } catch (error) {
      last = error;
      if (isDenied(error)) throw error;
    }
  }
  throw last instanceof Error ? last : new Error("Could not open that USB device.");
}

const CAPTURE_LABEL: Record<Capture, string> = {
  hd30: "960×544 · 30",
  sd60: "864×488 · 60 · lower quality",
  plugin: "Plugin",
};

function nextCapture(mode: Capture): Capture {
  return mode === "sd60" ? "hd30" : "sd60";
}

const CRT_LABEL: Record<Crt, string> = {
  off: "Off",
  scan: "Scan",
  slot: "Slot",
  shadow: "Shadow",
};

function nextCrt(crt: Crt): Crt {
  if (crt === "off") return "scan";
  if (crt === "scan") return "slot";
  if (crt === "slot") return "shadow";
  return "off";
}

const FIT_LABEL: Record<Fit, string> = {
  contain: "Fit",
  cover: "Fill",
  integer: "Pixel",
};

function nextFit(fit: Fit): Fit {
  if (fit === "contain") return "cover";
  if (fit === "cover") return "integer";
  return "contain";
}

function nextUpscale(mode: Upscale): Upscale {
  if (mode === "off") return "720";
  if (mode === "720") return "1080";
  if (mode === "1080") return "1440";
  return "off";
}

function exportSize(vw: number, vh: number, mode: Upscale) {
  if (!vw || !vh || mode === "off") return { w: vw, h: vh };
  const fit = (maxW: number, maxH: number) => {
    const scale = Math.min(maxW / vw, maxH / vh);
    let w = Math.max(2, Math.round(vw * scale));
    let h = Math.max(2, Math.round((w * vh) / vw));
    if (h > maxH) {
      h = maxH;
      w = Math.max(2, Math.round((h * vw) / vh));
    }
    if (w > maxW) {
      w = maxW;
      h = Math.max(2, Math.round((w * vh) / vw));
    }
    return { w, h };
  };
  if (mode === "720") return fit(1280, 720);
  if (mode === "1440") return fit(2560, 1440);
  return { w: vw * 2, h: vh * 2 };
}

function recordTarget(upscale: Upscale, recordSize: RecordSize): Upscale {
  return recordSize === "match" ? upscale : recordSize;
}

function nextRecordSize(size: RecordSize): RecordSize {
  if (size === "match") return "off";
  if (size === "off") return "720";
  if (size === "720") return "1080";
  if (size === "1080") return "1440";
  return "match";
}

function recordSizeLabel(size: RecordSize): string {
  if (size === "match") return "Current";
  if (size === "off") return "Native";
  return size;
}

function recordBits(w: number, h: number, fps: number) {
  const frames = Math.min(60, Math.max(24, Math.round(fps) || 30));
  return Math.max(8_000_000, Math.min(50_000_000, Math.round(w * h * frames * 0.5)));
}

function sourceSize(source: CanvasImageSource) {
  if (source instanceof HTMLVideoElement) return { w: source.videoWidth, h: source.videoHeight };
  if (source instanceof HTMLCanvasElement) return { w: source.width, h: source.height };
  return { w: 0, h: 0 };
}

function upscaleName(mode: Upscale): string {
  if (mode === "720") return "720";
  if (mode === "1080") return "1080";
  if (mode === "1440") return "1440";
  return "Off";
}

const GRADE_ROWS: { key: keyof Grade; label: string; min: number; max: number }[] = [
  { key: "brightness", label: "Brightness", min: -100, max: 100 },
  { key: "contrast", label: "Contrast", min: -100, max: 100 },
  { key: "saturation", label: "Saturation", min: -100, max: 100 },
  { key: "sharpness", label: "Sharpness", min: 0, max: 100 },
];

const BASE_THEMES: Theme[] = ["default", "ps1", "ps2", "ps3", "ps4", "ps5", "vita", "psp"];
let themeSonic = false;
let themeStatic = false;

function themeChoices(): Theme[] {
  const themes = [...BASE_THEMES];
  if (themeSonic) themes.push("sonic");
  if (themeStatic) themes.push("static");
  return themes;
}
const THEME_LABEL: Record<Theme, string> = {
  ps1: "PS1 Theme",
  ps2: "PS2 Theme",
  ps4: "PS4 Theme",
  ps3: "PS3 Theme",
  ps5: "PS5 Theme",
  vita: "PS Vita Theme",
  psp: "PSP Theme",
  sonic: "Sonic Theme",
  static: "Space Theme",
  default: "Default Theme",
};
const TITLE_SHADOW = "0 0 18px rgba(0,0,0,1), 0 2px 8px rgba(0,0,0,1), 0 0 2px #000";
const INFO_SHADOW = "0 1px 2px #000, 0 0 8px rgba(0,0,0,0.95)";
const BAR_RING = " ring-2 ring-white ring-offset-2 ring-offset-black";
const LETTER_OUTLINE =
  "-1px -1px 0 #000, 1px -1px 0 #000, -1px 1px 0 #000, 1px 1px 0 #000, 0 -1px 0 #000, 0 1px 0 #000, -1px 0 0 #000, 1px 0 0 #000";
const WORD_OUTLINE =
  "drop-shadow(1px 0 0 #000) drop-shadow(-1px 0 0 #000) drop-shadow(0 1px 0 #000) drop-shadow(0 -1px 0 #000)";
const SPACE_INK =
  "brightness(0) saturate(100%) invert(88%) sepia(63%) saturate(1467%) hue-rotate(358deg) brightness(103%) contrast(104%)";

function wordmarkInk(theme: Theme): string | undefined {
  if (theme === "static") return SPACE_INK;
  if (theme === "ps1" || theme === "ps2") return WORD_OUTLINE;
  return undefined;
}

function UfoMark({ className }: { className: string }) {
  return (
    <svg viewBox="0 0 72 44" className={className} aria-hidden>
      <ellipse cx="36" cy="38" rx="8" ry="2.4" fill="#9dffc4" opacity="0.45" />
      <path d="M22 20c3-10 8-14 14-14s11 4 14 14" fill="#b9e6ff" />
      <ellipse cx="36" cy="22" rx="30" ry="9" fill="#c5ceda" />
      <ellipse cx="36" cy="20" rx="30" ry="7.5" fill="#f7f9fc" />
      <ellipse cx="36" cy="18.5" rx="16" ry="3" fill="#d5deea" />
      <circle cx="14" cy="21" r="2.1" fill="#ffe81f" />
      <circle cx="26" cy="23.5" r="2.1" fill="#ffe81f" />
      <circle cx="46" cy="23.5" r="2.1" fill="#ffe81f" />
      <circle cx="58" cy="21" r="2.1" fill="#ffe81f" />
    </svg>
  );
}

function BrandMark({ theme, size, onPress }: { theme: Theme; size: "setup" | "wait"; onPress: () => void }) {
  const sonicLook = theme === "sonic";
  const box = size === "setup" ? "h-12 w-12" : "h-8 w-[4.21rem]";
  return (
    <button
      type="button"
      tabIndex={-1}
      aria-label="Vita"
      onClick={onPress}
      className={"relative grid shrink-0 place-items-center border-0 bg-transparent p-0 " + box}
    >
      {theme === "static" ? (
        <UfoMark className="h-full w-full" />
      ) : (
        <img
          src={vitaLogo}
          alt=""
          className={
            "h-full w-full object-contain " +
            (sonicLook
              ? "drop-shadow-[0_0_10px_rgba(40,150,255,0.95)]"
              : "drop-shadow-[0_1px_2px_rgba(0,0,0,0.85)]")
          }
        />
      )}
      {sonicLook ? (
        <span className="pointer-events-none absolute inset-[-2px] rounded-full border-[3px] border-[#ffd23a] shadow-[0_0_12px_#ffd23a,inset_0_0_6px_#fff4b0]" />
      ) : null}
    </button>
  );
}

function readPad(pad: Gamepad) {
  const pressed = (index: number) => Boolean(pad.buttons[index]?.pressed);
  let up = pressed(12);
  let down = pressed(13);
  let left = pressed(14);
  let right = pressed(15);
  if ((pad.axes[1] ?? 0) < -0.55) up = true;
  if ((pad.axes[1] ?? 0) > 0.55) down = true;
  if ((pad.axes[0] ?? 0) < -0.55) left = true;
  if ((pad.axes[0] ?? 0) > 0.55) right = true;
  if ((pad.axes[3] ?? 0) < -0.55) up = true;
  if ((pad.axes[3] ?? 0) > 0.55) down = true;
  if ((pad.axes[2] ?? 0) < -0.55) left = true;
  if ((pad.axes[2] ?? 0) > 0.55) right = true;
  return {
    up,
    down,
    left,
    right,
    accept: pressed(0),
    back: pressed(1),
    menu: pressed(9) || pressed(8) || pressed(17),
  };
}

const padFamily = (id: string): "xbox" | "play" | "both" => {
  const name = id.toLowerCase();
  const play = /dualshock|dualsense|playstation|054c|sony/.test(name) || (name.includes("wireless controller") && !name.includes("xbox"));
  const xbox = /xbox|xinput|x-box|045e|ally/.test(name);
  if (play && !xbox) return "play";
  if (xbox && !play) return "xbox";
  return "both";
}

function XboxFace({ letter, color }: { letter: string; color: string }) {
  return (
    <svg viewBox="0 0 16 16" className="size-4 shrink-0" aria-hidden>
      <circle cx="8" cy="8" r="7" fill="#141414" stroke="#2a2a2a" />
      <text x="8" y="11.4" textAnchor="middle" fontSize="9" fontWeight="700" fill={color} fontFamily="Arial, sans-serif">
        {letter}
      </text>
    </svg>
  );
}

function PsCross() {
  return (
    <svg viewBox="0 0 16 16" className="size-4 shrink-0" aria-hidden>
      <circle cx="8" cy="8" r="7" fill="#141414" stroke="#2a2a2a" />
      <path d="M5.1 5.1 L10.9 10.9 M10.9 5.1 L5.1 10.9" stroke="#8ec5ff" strokeWidth="1.7" strokeLinecap="round" />
    </svg>
  );
}

function PsCircle() {
  return (
    <svg viewBox="0 0 16 16" className="size-4 shrink-0" aria-hidden>
      <circle cx="8" cy="8" r="7" fill="#141414" stroke="#2a2a2a" />
      <circle cx="8" cy="8" r="3.1" fill="none" stroke="#ff4d4d" strokeWidth="1.7" />
    </svg>
  );
}

function XboxMenu() {
  return (
    <svg viewBox="0 0 16 16" className="size-4 shrink-0" aria-hidden>
      <circle cx="8" cy="8" r="7" fill="#141414" stroke="#2a2a2a" />
      <path d="M4.6 6.1h6.8M4.6 8h6.8M4.6 9.9h6.8" stroke="#f2f2f2" strokeWidth="1.15" strokeLinecap="round" />
    </svg>
  );
}

function PsOptions() {
  return (
    <svg viewBox="0 0 22 16" className="h-4 w-5 shrink-0" aria-hidden>
      <rect x="1" y="4" width="20" height="8" rx="4" fill="#141414" stroke="#2a2a2a" />
      <path d="M5 8h12" stroke="#f2f2f2" strokeWidth="1.4" strokeLinecap="round" />
    </svg>
  );
}

function DpadIcon() {
  return (
    <svg viewBox="0 0 16 16" className="size-4 shrink-0" aria-hidden>
      <path d="M6 1.5h4V6h4.5v4H10v4.5H6V10H1.5V6H6z" fill="#f2f2f2" />
    </svg>
  );
}

function LegendIcons({ kind, family }: { kind: "accept" | "back" | "menu" | "move"; family: "xbox" | "play" | "both" }) {
  const showXbox = family !== "play";
  const showPlay = family !== "xbox";
  if (kind === "move") return <DpadIcon />;
  return (
    <span className="inline-flex items-center gap-1">
      {showXbox ? kind === "accept" ? <XboxFace letter="A" color="#3ddc2b" /> : kind === "back" ? <XboxFace letter="B" color="#ff4d4d" /> : <XboxMenu /> : null}
      {showPlay ? kind === "accept" ? <PsCross /> : kind === "back" ? <PsCircle /> : <PsOptions /> : null}
    </span>
  );
}

function ControlLegend({
  mode,
  family,
  page,
}: {
  mode: "keys" | "pad" | "mouse";
  family: "xbox" | "play" | "both";
  page: "setup" | "stream";
}) {
  const padRows: { kind: "accept" | "back" | "menu" | "move"; label: string }[] =
    page === "stream"
      ? [
          { kind: "menu", label: "Menu" },
          { kind: "move", label: "Move" },
          { kind: "accept", label: "Choose" },
          { kind: "back", label: "Back" },
        ]
      : [
          { kind: "accept", label: "Choose" },
          { kind: "move", label: "Move" },
        ];
  const keys: [string, string][] =
    page === "stream"
      ? [
          ["M", "Mute"],
          ["S", "Shot"],
          ["R", "Record"],
          ["F", "Full"],
          ["Tab", "Menu"],
          ["Arrows", "Move"],
          ["Enter", "Choose"],
        ]
      : [
          ["Space", "Start"],
          ["Enter", "Choose"],
          ["Arrows", "Move"],
        ];
  const items =
    mode === "pad"
      ? padRows.map((row) => (
          <span key={row.kind} className="inline-flex items-center gap-1.5">
            <LegendIcons kind={row.kind} family={family} />
            {row.label}
          </span>
        ))
      : keys.map(([key, action]) => (
          <span key={key} className="inline-flex items-center gap-1.5">
            <span className="rounded border border-white/40 bg-white/10 px-1.5 py-0.5 font-mono text-[10px] leading-none">{key}</span>
            {action}
          </span>
        ));
  if (page === "stream") {
    return (
      <div className="pointer-events-none absolute bottom-28 right-3 top-20 z-[70] flex items-center">
        <div className="flex flex-col items-start gap-2 rounded-2xl border border-white/15 bg-black/75 px-3 py-3 text-xs text-white shadow-[0_8px_24px_rgba(0,0,0,0.45)]">
          {items}
        </div>
      </div>
    );
  }
  return (
    <div className="pointer-events-none absolute inset-x-0 bottom-4 z-[70] flex justify-center px-4">
      <div className="flex max-w-full flex-wrap items-center justify-center gap-x-4 gap-y-2 rounded-full border border-white/15 bg-black/75 px-4 py-2 text-xs text-white shadow-[0_8px_24px_rgba(0,0,0,0.45)]">
        {items}
      </div>
    </div>
  );
}
function panelHint(kind: "picture" | "sync", mode: "keys" | "pad" | "mouse") {
  if (mode === "mouse") {
    return kind === "picture" ? "Drag a slider, or use the buttons below." : "Drag the slider.";
  }
  const close = mode === "pad" ? "B closes." : "Esc closes.";
  if (kind === "sync") return `Left and right adjust this. ${close}`;
  return `Up and down pick a slider. Left and right change it. ${close}`;
}

function scrollFocus(id: string) {
  requestAnimationFrame(() => {
    const node = document.querySelector(`[data-nav="${CSS.escape(id)}"]`);
    if (node instanceof HTMLElement) node.scrollIntoView({ block: "nearest", inline: "nearest" });
  });
}

function guideEntries(camCount: number, saved: boolean, display = false): string[] {
  const items = ["theme", "start", "sounds", "issues", "recordings", "change-recordings", "shots", "change-shots"];
  if (camCount > 0) items.push("device");
  if (saved) items.push("forget");
  if (display) items.push("display");
  return items;
}

type BarSlot =
  | "sync"
  | "mix"
  | "min"
  | "close"
  | "ui"
  | "device"
  | "capture"
  | "fit"
  | "ai"
  | "picture"
  | "audio"
  | "aux"
  | "mute"
  | "shot"
  | "recres"
  | "record"
  | "full"
  | "disconnect";

function barRows(prefs: Prefs, desktopWindow: boolean, uiOn: boolean): BarSlot[][] {
  if (!uiOn) return [["ui"]];
  const top: BarSlot[] = ["sync", "mix"];
  if (desktopWindow) top.push("min", "close");
  top.push("ui");
  const bottom: BarSlot[] = ["device", "capture", "fit", "ai", "picture", "audio"];
  if (prefs.audioRoute === "aux") bottom.push("aux");
  bottom.push("mute", "shot", "recres", "record", "full", "disconnect");
  return [top, bottom];
}

function stepTheme(theme: Theme, step: number): Theme {
  const list = themeChoices();
  const index = Math.max(0, list.indexOf(theme));
  return list[(index + step + list.length) % list.length];
}

function nextTheme(theme: Theme): Theme {
  return stepTheme(theme, 1);
}

function overlayInPicture(
  picture: { left: number; top: number; width: number; height: number },
  aspect: Aspect,
) {
  const ratio = aspect === "4:3" ? 4 / 3 : 16 / 9;
  let width = picture.width;
  let height = width / ratio;
  if (height > picture.height) {
    height = picture.height;
    width = height * ratio;
  }
  width = Math.max(1, Math.round(width));
  height = Math.max(1, Math.round(height));
  return {
    left: picture.left + Math.round((picture.width - width) / 2),
    top: picture.top + Math.round((picture.height - height) / 2),
    width,
    height,
  };
}

function pictureBox(frameW: number, frameH: number, iw: number, ih: number, fit: Fit) {
  if (fit === "integer") {
    const scale = Math.min(Math.floor(frameW / iw), Math.floor(frameH / ih));
    if (scale >= 1) {
      const width = iw * scale;
      const height = ih * scale;
      return {
        left: Math.round((frameW - width) / 2),
        top: Math.round((frameH - height) / 2),
        width,
        height,
      };
    }
  }
  const cover = fit === "cover";
  const scale = cover ? Math.max(frameW / iw, frameH / ih) : Math.min(frameW / iw, frameH / ih);
  const width = Math.max(1, Math.round(iw * scale));
  const height = Math.max(1, Math.round(ih * scale));
  return {
    left: Math.round((frameW - width) / 2),
    top: Math.round((frameH - height) / 2),
    width,
    height,
  };
}

function buildMix(ctx: AudioContext): { input: GainNode; output: GainNode } {
  const input = ctx.createGain();
  const highpass = ctx.createBiquadFilter();
  highpass.type = "highpass";
  highpass.frequency.value = 32;
  highpass.Q.value = 0.7;
  const body = ctx.createBiquadFilter();
  body.type = "lowshelf";
  body.frequency.value = 120;
  body.gain.value = 1.5;
  const presence = ctx.createBiquadFilter();
  presence.type = "peaking";
  presence.frequency.value = 3400;
  presence.Q.value = 0.8;
  presence.gain.value = 2.2;
  const air = ctx.createBiquadFilter();
  air.type = "highshelf";
  air.frequency.value = 9000;
  air.gain.value = 1.5;
  const comp = ctx.createDynamicsCompressor();
  comp.threshold.value = -20;
  comp.knee.value = 16;
  comp.ratio.value = 2.4;
  comp.attack.value = 0.004;
  comp.release.value = 0.16;
  const split = ctx.createChannelSplitter(2);
  const midL = ctx.createGain();
  const midR = ctx.createGain();
  const sideL = ctx.createGain();
  const sideR = ctx.createGain();
  midL.gain.value = 0.5;
  midR.gain.value = 0.5;
  sideL.gain.value = 0.7;
  sideR.gain.value = -0.7;
  const mid = ctx.createGain();
  const side = ctx.createGain();
  const invert = ctx.createGain();
  invert.gain.value = -1;
  const merge = ctx.createChannelMerger(2);
  const output = ctx.createGain();
  output.gain.value = 0.9;
  input.connect(highpass);
  highpass.connect(body);
  body.connect(presence);
  presence.connect(air);
  air.connect(comp);
  comp.connect(split);
  split.connect(midL, 0);
  split.connect(midR, 1);
  split.connect(sideL, 0);
  split.connect(sideR, 1);
  midL.connect(mid);
  midR.connect(mid);
  sideL.connect(side);
  sideR.connect(side);
  side.connect(invert);
  mid.connect(merge, 0, 0);
  side.connect(merge, 0, 0);
  mid.connect(merge, 0, 1);
  invert.connect(merge, 0, 1);
  merge.connect(output);
  return { input, output };
}

export function VitaDock() {
  const videoRef = useRef<HTMLVideoElement>(null);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const gainRef = useRef<GainNode | null>(null);
  const delayRef = useRef<DelayNode | null>(null);
  const postRef = useRef<GainNode | null>(null);
  const mixRef = useRef<{ input: GainNode; output: GainNode } | null>(null);
  const syncCanvasRef = useRef<HTMLCanvasElement>(null);
  const syncRef = useRef(0);
  const processingRef = useRef(false);
  const audioSourceRef = useRef<MediaStreamAudioSourceNode | null>(null);
  const audioStreamRef = useRef<MediaStream | null>(null);
  const attachRef = useRef<() => void>(() => {});
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const crtCanvasRef = useRef<HTMLCanvasElement>(null);
  const crtCropRef = useRef({ x: 0, y: 0, w: 1, h: 1 });
  const hudDismissed = useRef(false);
  const liveCanvasRef = useRef<HTMLCanvasElement>(null);
  const liveStamp = useRef(0);
  const [liveFrames, setLiveFrames] = useState(false);
  const frameRef = useRef<HTMLDivElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const prefsRef = useRef<Prefs>(DEFAULT_PREFS);
  const replacing = useRef(false);
  const holdGuide = useRef(false);
  const manualCut = useRef(false);
  const dismissedRef = useRef(false);
  const hadDeviceRef = useRef(false);
  const missingPollsRef = useRef(0);
  const deviceMenuOpen = useRef(false);
  const camsSigRef = useRef("");
  const pendingCamsRef = useRef<MediaDeviceInfo[] | null>(null);
  const flushCamsRef = useRef<() => void>(() => {});
  const hudRef = useRef(true);
  const fullRef = useRef(false);
  const modeRef = useRef<DisplayMode>("window");
  const runRef = useRef<(gesture: boolean, forceId?: string) => void>(() => {});

  const [prefs, setPrefs] = useState<Prefs>(DEFAULT_PREFS);
  const [cams, setCams] = useState<MediaDeviceInfo[]>([]);
  const [audioIns, setAudioIns] = useState<MediaDeviceInfo[]>([]);
  const [phase, setPhase] = useState<"guide" | "wait" | "live" | "asleep">("guide");
  const [booting, setBooting] = useState(true);
  const [trayOn, setTrayOn] = useState(false);
  const [trayAsk, setTrayAsk] = useState(false);
  const [status, setStatus] = useState("Checking for a Vita on USB…");
  const [denied, setDenied] = useState<"" | "blocked" | "policy">("");
  const [meta, setMeta] = useState<Meta>({ label: "", width: 0, height: 0 });
  const [fps, setFps] = useState(0);
  const [hud, setHud] = useState(true);
  const [uiOn, setUiOn] = useState(true);
  const [mode, setMode] = useState<DisplayMode>("window");
  const [native, setNative] = useState({ w: 0, h: 0 });
  const [frame, setFrame] = useState({ w: 0, h: 0 });
  const [href, setHref] = useState("");
  const [busy, setBusy] = useState(false);
  const [streamGen, setStreamGen] = useState(0);
  const [hasAudio, setHasAudio] = useState(false);
  const [recording, setRecording] = useState(false);
  const [recSeconds, setRecSeconds] = useState(0);
  const [recNote, setRecNote] = useState("");
  const [held, setHeld] = useState(false);
  const [switching, setSwitching] = useState(false);
  const [pictureOpen, setPictureOpen] = useState(false);
  const [syncOpen, setSyncOpen] = useState(false);
  const [volumeOpen, setVolumeOpen] = useState(false);
  const volumeHide = useRef<number | null>(null);
  const [volumePos, setVolumePos] = useState({ x: 0, y: 0 });
  const syncMenuRef = useRef<HTMLSpanElement>(null);
  const picturePanelRef = useRef<HTMLDivElement>(null);
  const pictureButtonRef = useRef<HTMLSpanElement>(null);
  const [mixFlash, setMixFlash] = useState(0);
  const [mixOffFlash, setMixOffFlash] = useState(0);
  const [notice, setNotice] = useState({ id: 0, text: "" });
  const menuRef = useRef(false);
  const menuIndexRef = useRef(0);
  const [menuOpen, setMenuOpen] = useState(false);
  const [menuIndex, setMenuIndex] = useState(0);
  const phaseRef = useRef(phase);
  phaseRef.current = phase;
  const dockingRef = useRef(false);
  const [docking, setDocking] = useState(false);
  useEffect(() => {
    if (!docking) return;
    const cap = window.setTimeout(() => {
      dockingRef.current = false;
      setDocking(false);
    }, phase === "live" ? 6000 : 12000);
    return () => window.clearTimeout(cap);
  }, [docking, phase]);
  const camsRef = useRef(cams);
  camsRef.current = cams;
  const audioInsRef = useRef(audioIns);
  audioInsRef.current = audioIns;
  const pictureOpenRef = useRef(false);
  const syncOpenRef = useRef(false);
  pictureOpenRef.current = pictureOpen;
  syncOpenRef.current = syncOpen;
  const uiOnRef = useRef(true);
  uiOnRef.current = uiOn;
  const [barSlot, setBarSlot] = useState<BarSlot>("device");
  const barSlotRef = useRef<BarSlot>("device");
  const [guideIndex, setGuideIndex] = useState(1);
  const guideIndexRef = useRef(1);
  const [inputMode, setInputMode] = useState<"keys" | "pad" | "mouse">("mouse");
  const inputModeRef = useRef<"keys" | "pad" | "mouse">("mouse");
  const [promptMode, setPromptMode] = useState<"keys" | "pad">("keys");
  const [padKind, setPadKind] = useState<"xbox" | "play" | "both">("both");
  const padKindRef = useRef<"xbox" | "play" | "both">("both");
  const [waitIndex, setWaitIndex] = useState(0);
  const waitIndexRef = useRef(0);
  const [pictureIndex, setPictureIndex] = useState(0);
  const pictureIndexRef = useRef(0);
  const [updateNote, setUpdateNote] = useState("");
  const [sonicOn, setSonicOn] = useState(sonicUnlocked);
  themeSonic = sonicOn;
  const [staticOn, setStaticOn] = useState(staticUnlocked);
  themeStatic = staticOn;
  const staticOnRef = useRef(staticOn);
  staticOnRef.current = staticOn;
  const vitaTaps = useRef(0);
  const [displays, setDisplays] = useState<DockDisplay[]>([]);
  const displaysRef = useRef<DockDisplay[]>([]);
  displaysRef.current = displays;
  const [bootDisplay, setBootDisplay] = useState<number | null>(null);
  const bootDisplayRef = useRef<number | null>(null);
  bootDisplayRef.current = bootDisplay;
  const [projectorId, setProjectorId] = useState<number | null>(null);
  const enhanceControl = useRef<EnhanceControl>({
    mode: "grade",
    grade: () => DEFAULT_GRADE,
    range: () => "full",
    assist: () => false,
  });
  const recorderRef = useRef<MediaRecorder | null>(null);
  const recordingRef = useRef(false);
  const recordChunks = useRef<Blob[]>([]);
  const recordDest = useRef<MediaStreamAudioDestinationNode | null>(null);
  const exportRef = useRef<HTMLCanvasElement | null>(null);
  const recordTrack = useRef<(MediaStreamTrack & { requestFrame?: () => void }) | null>(null);
  const recordBitsRef = useRef(8_000_000);
  const recordFpsRef = useRef(30);
  const recordStamp = useRef(0);
  const plainKind = useRef<"raf" | "rvfc" | "timer">("raf");
  const crtScratchRef = useRef<HTMLCanvasElement | null>(null);
  const masterRef = useRef<HTMLCanvasElement | null>(null);
  const snapOnceRef = useRef(false);
  const wantsMasterRef = useRef(false);
  const plainPump = useRef(0);

  function flash(text: string) {
    setNotice((current) => ({ id: current.id + 1, text }));
  }

  function unlockSonic() {
    if (sonicOn) return;
    try {
      localStorage.setItem("vita-dock-sonic-ring", "1");
    } catch {
      /* ignore */
    }
    themeSonic = true;
    setSonicOn(true);
    playRing();
    persist({ ...prefsRef.current, theme: "sonic" });
  }

  function unlockStatic() {
    if (staticOn) return;
    try {
      localStorage.setItem("vita-dock-static", "1");
    } catch {
      /* ignore */
    }
    themeStatic = true;
    setStaticOn(true);
    playTrophy();
    persist({ ...prefsRef.current, theme: "static" });
  }

  function tapVita() {
    if (staticOnRef.current || vitaTaps.current >= 5) return;
    vitaTaps.current += 1;
    if (vitaTaps.current === 5) {
      staticOnRef.current = true;
      unlockStatic();
    }
  }

  function chooseBootDisplay(id: number | null) {
    setBootDisplay(id);
    bootDisplayRef.current = id;
    void desktopBridge()?.setBootDisplay?.(id);
  }

  function stepBootDisplay(step: number) {
    const list = displaysRef.current;
    if (!list.length) return;
    playPanelOpen();
    const current = list.findIndex((display) => display.id === bootDisplayRef.current);
    const next = list[(Math.max(0, current) + step + list.length) % list.length];
    chooseBootDisplay(next.id);
  }

  function navGuide() {
    return guideEntries(
      camsRef.current.length,
      Boolean(prefsRef.current.deviceId),
      displaysRef.current.length > 0 && desktopBridge() != null,
    );
  }

  const captureSwap = useRef<Capture | null>(null);

  function cycleCapture(fromKeys = false) {
    const previous = prefsRef.current.capture;
    const capture = nextCapture(previous);
    if (fromKeys) playSelect();
    else playCursor();
    persist({ ...prefsRef.current, capture });
    captureSwap.current = previous;
    const id = prefsRef.current.deviceId;
    if (id && phaseRef.current === "live") {
      setSwitching(true);
      runRef.current(true, id);
    } else flash(CAPTURE_LABEL[capture]);
  }

  function cycleRange() {
    const range: Range = prefsRef.current.range === "limited" ? "full" : "limited";
    playCursor();
    persist({ ...prefsRef.current, range });
    flash(range === "limited" ? "Full color" : "Limited");
  }

  function toggleMenu() {
    const next = !menuRef.current;
    menuRef.current = next;
    setMenuOpen(next);
    if (next) {
      hudRef.current = true;
      setHud(true);
      scrollFocus(`dock-${menuIndexRef.current}`);
    }
  }

  function closeMenu() {
    menuRef.current = false;
    setMenuOpen(false);
  }

  function moveMenu(step: number) {
    playScroll();
    const count = 6;
    const next = (menuIndexRef.current + step + count) % count;
    menuIndexRef.current = next;
    setMenuIndex(next);
    scrollFocus(`dock-${next}`);
  }

  function activateMenu(fromKeys = false) {
    const index = menuIndexRef.current;
    if (index === 0) {
      cycleCapture(fromKeys);
      return;
    }
    if (index === 1) {
      const fit = nextFit(prefsRef.current.fit);
      if (fromKeys) playSelect();
      else playCursor();
      persist({ ...prefsRef.current, fit });
      flash(FIT_LABEL[fit]);
      return;
    }
    if (index === 2) {
      const upscale = nextUpscale(prefsRef.current.upscale);
      playUpscale();
      persist({ ...prefsRef.current, upscale });
      flash(upscale === "off" ? "AI off" : upscaleName(upscale));
      return;
    }
    if (index === 3) {
      playAudioSwap();
      const audioRoute = prefsRef.current.audioRoute === "aux" ? "usb" : "aux";
      persist({ ...prefsRef.current, audioRoute });
      attachRef.current();
      flash(audioRoute === "aux" ? "AUX" : "USB");
      return;
    }
    if (index === 4) {
      const mix = !prefsRef.current.mix;
      persist({ ...prefsRef.current, mix });
      applyMix(mix);
      if (mix) {
        playMixOn();
        setMixOffFlash(0);
        setMixFlash((n) => n + 1);
      } else {
        playMixOff();
        setMixFlash(0);
        setMixOffFlash((n) => n + 1);
      }
      return;
    }
    if (index === 5) {
      const leaving = modeRef.current !== "window";
      chooseMode(leaving ? "window" : "borderless");
      flash(leaving ? "Window" : "Full-screen");
      return;
    }
  }

  function persist(next: Prefs) {
    setSystemSounds(next.chime);
    prefsRef.current = next;
    setPrefs(next);
    try {
      localStorage.setItem(KEY, JSON.stringify(next));
    } catch {
      /* ignore */
    }
  }
  const persistRef = useRef(persist);
  persistRef.current = persist;

  function toggleSystemSounds() {
    const chime = !prefsRef.current.chime;
    systemSounds = true;
    if (chime) playUnmute();
    else playMute();
    persist({ ...prefsRef.current, chime });
  }

  useEffect(() => {
    const bridge = desktopBridge();
    if (!bridge?.checkUpdate) return;
    void bridge.checkUpdate().then((state) => {
      if (state === "newer") setUpdateNote("Update available");
      else if (state === "current") setUpdateNote("Up to date");
    });
  }, []);

  function mediaDir(kind: "recordings" | "screenshots") {
    return kind === "recordings" ? prefsRef.current.recordDir ?? "" : prefsRef.current.shotDir ?? "";
  }

  async function pickMediaFolder(kind: "recordings" | "screenshots") {
    const picked = await desktopBridge()?.pickFolder?.();
    if (!picked) return;
    if (kind === "recordings") persist({ ...prefsRef.current, recordDir: picked });
    else persist({ ...prefsRef.current, shotDir: picked });
    void desktopBridge()?.ensureFolders?.(prefsRef.current.recordDir ?? "", prefsRef.current.shotDir ?? "");
  }

  function openMediaFolder(kind: "recordings" | "screenshots") {
    const bridge = desktopBridge();
    if (!bridge?.openFolder) return;
    void bridge.openFolder(kind, mediaDir(kind));
  }

  useEffect(() => {
    let dead = false;
    let opened = false;
    let bootPlayed = false;
    let bootPending = false;
    const stored = loadPrefs();
    systemSounds = stored.chime;
    const tryBootSound = () => {
      if (dead || bootPlayed || bootPending || traySilent) return;
      bootPending = true;
      void playBootReady().then((ok) => {
        bootPending = false;
        if (ok) bootPlayed = true;
      });
    };
    const ready = () => {
      if (dead || opened) return;
      opened = true;
      setBooting(false);
    };
    const boot = async () => {
      const audible = await desktopBridge()?.audible?.();
      if (!dead && audible === false) traySilent = true;
      void desktopBridge()?.ensureFolders?.(stored.recordDir ?? "", stored.shotDir ?? "");
      await warmSounds();
      tryBootSound();
      ready();
    };
    void boot();
    const cap = window.setTimeout(ready, 4000);
    return () => {
      dead = true;
      window.clearTimeout(cap);
    };
  }, []);

  useEffect(() => {
    const bridge = desktopBridge();
    const apply = (on: boolean) => {
      traySilent = !on;
      if (gainRef.current) gainRef.current.gain.value = on && !prefsRef.current.muted ? prefsRef.current.volume : 0;
      if (on && audioCtxRef.current?.state === "suspended") void audioCtxRef.current.resume().catch(() => {});
    };
    void bridge?.audible?.().then((on) => {
      if (typeof on === "boolean") apply(on);
    });
    return bridge?.onAudible?.(apply);
  }, []);

  useEffect(() => {
    const bridge = desktopBridge();
    if (!bridge?.trayStatus) return;
    void bridge.trayStatus().then((state) => {
      if (!state) return;
      setTrayOn(state.enabled === true);
      if (!state.asked) setTrayAsk(true);
      setBootDisplay(typeof state.displayId === "number" ? state.displayId : null);
    });
  }, []);

  useEffect(() => {
    const bridge = desktopBridge();
    if (!bridge?.listDisplays) return;
    const apply = (list: DockDisplay[]) => {
      if (!Array.isArray(list)) return;
      setDisplays(list.filter((display) => display && typeof display.id === "number"));
    };
    void bridge.listDisplays().then(apply);
    return bridge.onDisplays?.(apply);
  }, []);

  useEffect(() => {
    if (phase !== "live" || dismissedRef.current) return;
    void desktopBridge()?.reveal?.();
  }, [phase]);

  function watchDeviceMenu(open: boolean) {
    deviceMenuOpen.current = open;
    if (!open) flushCamsRef.current();
  }

  function chooseTray(enabled: boolean) {
    setTrayOn(enabled);
    setTrayAsk(false);
    void desktopBridge()?.setTrayDock?.(enabled);
  }

  useEffect(() => {
    if (!recording) return;
    const started = performance.now();
    const timer = window.setInterval(() => {
      setRecSeconds(Math.floor((performance.now() - started) / 1000));
    }, 250);
    return () => window.clearInterval(timer);
  }, [recording]);

  useEffect(() => {
    if (!syncOpen && !pictureOpen) return;
    const onPointer = (event: PointerEvent) => {
      const target = event.target;
      if (!(target instanceof Node)) return;
      let closed = false;
      if (syncOpen && !syncMenuRef.current?.contains(target)) {
        setSyncOpen(false);
        closed = true;
      }
      const inPicture = picturePanelRef.current?.contains(target) || pictureButtonRef.current?.contains(target);
      if (pictureOpen && !inPicture) {
        setPictureOpen(false);
        closed = true;
      }
      if (closed) playPanelClose();
    };
    window.addEventListener("pointerdown", onPointer);
    return () => window.removeEventListener("pointerdown", onPointer);
  }, [syncOpen, pictureOpen]);

  useEffect(() => {
    let dead = false;
    let raf = 0;
    const queue: { t: number; bmp: ImageBitmap }[] = [];
    const clear = () => {
      while (queue.length) queue.shift()?.bmp.close();
    };
    const loop = async () => {
      if (dead) return;
      const ms = syncRef.current;
      const out = syncCanvasRef.current;
      if (ms < 0 && out) {
        const enhanced = processingRef.current ? canvasRef.current : null;
        const source = enhanced && enhanced.width > 0 ? enhanced : videoRef.current;
        const ready = source ? ("videoWidth" in source ? source.videoWidth > 0 : source.width > 0) : false;
        if (ready && source) {
          try {
            const bmp = await createImageBitmap(source);
            if (dead || syncRef.current >= 0) bmp.close();
            else {
              queue.push({ t: performance.now(), bmp });
              const cutoff = performance.now() + syncRef.current;
              while (queue.length > 1 && queue[0].t <= cutoff) queue.shift()?.bmp.close();
              const frame = queue[0];
              const ctx = out.getContext("2d");
              if (frame && ctx) {
                const dpr = Math.min(window.devicePixelRatio || 1, 2);
                const cw = Math.max(2, Math.round(out.clientWidth * dpr) || frame.bmp.width);
                const ch = Math.max(2, Math.round(out.clientHeight * dpr) || frame.bmp.height);
                if (out.width !== cw) out.width = cw;
                if (out.height !== ch) out.height = ch;
                ctx.drawImage(frame.bmp, 0, 0, cw, ch);
              }
            }
          } catch {
            /* this frame was not ready */
          }
        }
      } else clear();
      if (!dead) raf = requestAnimationFrame(() => void loop());
    };
    raf = requestAnimationFrame(() => void loop());
    return () => {
      dead = true;
      cancelAnimationFrame(raf);
      clear();
    };
  }, []);

  useEffect(() => {
    if (phase === "live") return;
    const rec = recorderRef.current;
    if (rec && rec.state !== "inactive") rec.stop();
  }, [phase]);

  function applyVolume(volume: number) {
    if (gainRef.current) gainRef.current.gain.value = traySilent || prefsRef.current.muted ? 0 : volume;
  }

  function applyMix(on: boolean) {
    const post = postRef.current;
    const gain = gainRef.current;
    const mix = mixRef.current;
    if (!post || !gain || !mix) return;
    try {
      post.disconnect();
    } catch {
      /* the bus was not connected yet */
    }
    post.connect(on ? mix.input : gain);
  }

  function applySync(ms: number) {
    syncRef.current = ms;
    const source = audioSourceRef.current;
    const delay = delayRef.current;
    const post = postRef.current;
    const ctx = audioCtxRef.current;
    if (!source || !delay || !post || !ctx) return;
    try {
      source.disconnect();
    } catch {
      /* the source was not connected yet */
    }
    if (ms > 0) {
      delay.delayTime.setTargetAtTime(ms / 1000, ctx.currentTime, 0.02);
      source.connect(delay);
    } else {
      source.connect(post);
    }
  }

  function stopAudio() {
    audioStreamRef.current?.getTracks().forEach((track) => track.stop());
    audioStreamRef.current = null;
    audioSourceRef.current?.disconnect();
    audioSourceRef.current = null;
    delayRef.current = null;
    postRef.current = null;
    mixRef.current = null;
    const ctx = audioCtxRef.current;
    audioCtxRef.current = null;
    gainRef.current = null;
    if (ctx) void ctx.close().catch(() => {});
    setHasAudio(false);
  }

  function stopStream() {
    replacing.current = true;
    const stream = streamRef.current;
    streamRef.current = null;
    stream?.getTracks().forEach((track) => track.stop());
    stopAudio();
    const video = videoRef.current;
    if (video) video.srcObject = null;
    window.setTimeout(() => {
      if (!streamRef.current) replacing.current = false;
    }, 1500);
  }

  function cutStream() {
    manualCut.current = true;
    holdGuide.current = false;
    if (recorderRef.current && recorderRef.current.state !== "inactive") stopRecording();
    stopStream();
    playNotify();
    setHeld(false);
    setFps(0);
    setPhase("asleep");
    setStatus("The Vita picture stopped.");
  }

  useEffect(() => {
    setHref(window.location.href);
    let dead = false;
    let hadLive = false;
    let gen = 0;
    let inFlight = false;
    let askedOnce = false;

    const commitPrefs = (next: Prefs) => {
      setSystemSounds(next.chime);
      prefsRef.current = next;
      setPrefs(next);
      try {
        localStorage.setItem(KEY, JSON.stringify(next));
      } catch {
        /* ignore */
      }
    };

    const camSig = (cameras: MediaDeviceInfo[]) => cameras.map((cam) => `${cam.deviceId}\0${cam.label}`).join("\n");

    const publishCams = (cameras: MediaDeviceInfo[]) => {
      if (deviceMenuOpen.current) {
        pendingCamsRef.current = cameras;
        return;
      }
      const sig = camSig(cameras);
      if (sig === camsSigRef.current) return;
      camsSigRef.current = sig;
      setCams(cameras);
    };

    flushCamsRef.current = () => {
      const pending = pendingCamsRef.current;
      pendingCamsRef.current = null;
      if (!pending) return;
      const sig = camSig(pending);
      if (sig === camsSigRef.current) return;
      camsSigRef.current = sig;
      setCams(pending);
    };

    const observeDevices = (cameras: MediaDeviceInfo[]) => {
      const labeled = cameras.filter((cam) => cam.deviceId && cam.label);
      const external = labeled.filter((cam) => !isBuiltin(cam.label));
      const unlabeled = cameras.some((cam) => cam.deviceId && !cam.label);
      if (external.length === 0 && !unlabeled) {
        if (missingPollsRef.current === 0) missingPollsRef.current = Date.now();
        if (Date.now() - missingPollsRef.current >= 4000) {
          hadDeviceRef.current = false;
          dismissedRef.current = false;
        }
        return { allow: false, fresh: false };
      }
      if (external.length === 0) {
        if (dismissedRef.current) return { allow: false, fresh: false };
        return { allow: true, fresh: false };
      }
      missingPollsRef.current = 0;
      const fresh = !hadDeviceRef.current;
      hadDeviceRef.current = true;
      if (dismissedRef.current) return { allow: false, fresh: false };
      return { allow: true, fresh };
    };

    const releaseDock = () => {
      if (!dockingRef.current) return;
      dockingRef.current = false;
      setDocking(false);
    };

    async function run(gesture: boolean, forceId?: string) {
      if (inFlight) return;
      if (!navigator.mediaDevices?.getUserMedia) {
        setPhase("guide");
        setStatus("This browser cannot open USB video. Try Chrome, or the Vita Dock app.");
        releaseDock();
        return;
      }
      if (gesture || forceId) {
        holdGuide.current = false;
        manualCut.current = false;
        dismissedRef.current = false;
      } else if (holdGuide.current || manualCut.current) {
        setBusy(false);
        setPhase(holdGuide.current ? "guide" : "asleep");
        return;
      }
      if (!gesture && !forceId) {
        let watched: MediaDeviceInfo[] = [];
        try {
          watched = await listCams();
        } catch {
          watched = [];
        }
        if (deviceMenuOpen.current) {
          pendingCamsRef.current = watched;
          observeDevices(watched);
          return;
        }
        publishCams(watched);
        const decision = observeDevices(watched);
        if (!decision.allow) {
          setStatus(hadLive ? "The Vita picture stopped." : "Waiting for the Vita on USB…");
          return;
        }
        if (decision.fresh) void desktopBridge()?.reveal?.();
      }
      inFlight = true;
      const token = ++gen;
      const stale = () => dead || token !== gen;
      const swapping = captureSwap.current;
      if (gesture || forceId) setBusy(true);
      let restoreCapture = false;
      try {
        let cameras = await listCams();
        if (stale()) return;
        publishCams(cameras);
        let permitted = cameras.some((c) => c.label);
        let probe: MediaStream | null = null;

        if (!permitted) {
          if (!gesture && !forceId && askedOnce) {
            setPhase(holdGuide.current ? "guide" : hadLive ? "asleep" : "guide");
            setDenied("");
            setStatus(hadLive ? "The Vita picture stopped." : "Waiting for the Vita on USB…");
            releaseDock();
            return;
          }
          if (!gesture && !forceId) askedOnce = true;
          probe = await navigator.mediaDevices.getUserMedia({ audio: false, video: true });
          if (stale()) {
            probe.getTracks().forEach((t) => t.stop());
            return;
          }
          cameras = await listCams();
          publishCams(cameras);
          permitted = true;
        }

        const id = chooseId(cameras, prefsRef.current, gesture, forceId);
        if (!id) {
          probe?.getTracks().forEach((t) => t.stop());
          setDenied("");
          setPhase(holdGuide.current || gesture || !hadLive ? "guide" : "asleep");
          setStatus(
            gesture
              ? cameras.length > 1
                ? "Several cameras are connected. Choose the Vita."
                : "No Vita camera yet. Start the stream in USB Stream Control, then press Start Stream again."
              : hadLive
                ? "The Vita picture stopped."
                : "Waiting for the Vita on USB…",
          );
          releaseDock();
          return;
        }
        const chosen = cameras.find((c) => c.deviceId === id);
        if (!forceId && isBuiltin(chosen?.label || "")) {
          probe?.getTracks().forEach((t) => t.stop());
          commitPrefs({ ...prefsRef.current, deviceId: null, locked: false, seen: false });
          setPhase("guide");
          setDenied("");
          setStatus("A built-in camera is not the Vita. Plug the Vita in and press Start Stream.");
          releaseDock();
          return;
        }
        let stream = probe;
        const probeId = probe?.getVideoTracks()[0]?.getSettings().deviceId;
        if (swapping && streamRef.current) {
          replacing.current = true;
          stopStream();
          await new Promise((resolve) => setTimeout(resolve, 250));
          if (stale()) return;
        }
        if (!stream || probeId !== id || prefsRef.current.capture !== "plugin") {
          stream?.getTracks().forEach((t) => t.stop());
          stream = null;
          await new Promise((resolve) => setTimeout(resolve, 150));
          if (stale()) return;
          stream = await openExact(id, prefsRef.current.capture);
        }
        if (stale()) {
          stream.getTracks().forEach((t) => t.stop());
          return;
        }

        stopStream();
        streamRef.current = stream;
        const track = stream.getVideoTracks()[0];
        if (!track) throw new Error("The USB device has no video track.");
        const hinted = track as MediaStreamTrack & { contentHint?: string };
        hinted.contentHint = "detail";
        const settings = track.getSettings();
        const label =
          cameras.find((c) => c.deviceId === (settings.deviceId || id))?.label ||
          track.label ||
          "USB video";
        const builtin = isBuiltin(label);
        if (builtin && !forceId) {
          stream.getTracks().forEach((t) => t.stop());
          streamRef.current = null;
          commitPrefs({ ...prefsRef.current, deviceId: null, locked: false, seen: false });
          setPhase("guide");
          setStatus("A built-in camera is not the Vita. Plug the Vita in and press Start Stream.");
          releaseDock();
          return;
        }
        if (holdGuide.current) {
          stream.getTracks().forEach((t) => t.stop());
          streamRef.current = null;
          setPhase("guide");
          releaseDock();
          return;
        }
        setMeta({
          label,
          width: settings.width ?? 0,
          height: settings.height ?? 0,
        });
        commitPrefs({
          ...prefsRef.current,
          deviceId: settings.deviceId || id,
          seen: true,
          locked: true,
        });
        setDenied("");
        hadLive = true;
        setHeld(false);
        setPhase("live");
        setStatus("Live");
        setHud(true);
        if (!builtin && prefsRef.current.chime && !swapping) playConnectChime();
        if (swapping) {
          const width = settings.width ?? 0;
          const height = settings.height ?? 0;
          const size = width && height ? `${width}×${height}` : CAPTURE_LABEL[prefsRef.current.capture];
          flash(prefsRef.current.capture === "sd60" ? `${size} · 60 · lower quality` : prefsRef.current.capture === "hd30" ? `${size} · 30` : size);
          captureSwap.current = null;
        }
        setStreamGen((n) => n + 1);
        const cam = cameras.find((c) => c.deviceId === (settings.deviceId || id));
        const groupId = cam?.groupId || settings.groupId;
        void attachAudio(groupId, token, label);

        const drop = () => {
          if (replacing.current || dead || manualCut.current || holdGuide.current) return;
          playSignalLost();
          streamRef.current = null;
          setHeld(false);
          setPhase("asleep");
          setStatus("The Vita picture stopped.");
          setFps(0);
          void run(false);
        };
        track.addEventListener("ended", drop);
        track.addEventListener("mute", () => {
          window.setTimeout(() => {
            if (dead || replacing.current || manualCut.current || holdGuide.current || track.readyState !== "live" || !track.muted) return;
            playSignalLost();
            setHeld(true);
          }, 500);
        });
        track.addEventListener("unmute", () => setHeld(false));
        window.setTimeout(() => {
          replacing.current = false;
        }, 400);
      } catch (error) {
        if (stale()) return;
        if (swapping && hadLive && !isDenied(error)) {
          captureSwap.current = null;
          commitPrefs({ ...prefsRef.current, capture: swapping });
          flash(`Kept ${CAPTURE_LABEL[swapping]}`);
          restoreCapture = true;
          return;
        }
        stopStream();
        if (isDenied(error)) {
          setDenied(policyBlocked(error) ? "policy" : "blocked");
          setPhase("guide");
          setStatus(
            policyBlocked(error)
              ? "Camera is blocked in this embedded view. Open Vita Dock in its own window."
              : "Camera permission is blocked. Allow it in the address bar, then Start again.",
          );
        } else if (isMissing(error)) {
          setPhase(holdGuide.current ? "guide" : hadLive ? "asleep" : prefsRef.current.seen ? "wait" : "guide");
          setStatus(hadLive ? "The Vita picture stopped." : "Waiting for the Vita on USB…");
        } else {
          setPhase("guide");
          setStatus(error instanceof Error ? error.message : "Could not open the USB stream.");
        }
        releaseDock();
      } finally {
        inFlight = false;
        if (!stale() && (gesture || forceId)) setBusy(false);
        if (!restoreCapture) setSwitching(false);
        if (restoreCapture && !dead) void run(true, prefsRef.current.deviceId || undefined);
      }
    }

    async function attachAudio(groupId: string | undefined, token: number, videoLabel: string) {
      const inputs = (await navigator.mediaDevices.enumerateDevices()).filter(
        (device) => device.kind === "audioinput" && device.deviceId,
      );
      if (dead || token !== gen) return;
      if (!deviceMenuOpen.current) setAudioIns(inputs);
      const route = prefsRef.current.audioRoute;
      const match =
        route === "aux" ? pickAux(inputs, groupId, prefsRef.current.auxId) : pickAudio(inputs, groupId, videoLabel);
      if (!match) {
        audioStreamRef.current?.getTracks().forEach((track) => track.stop());
        audioStreamRef.current = null;
        audioSourceRef.current?.disconnect();
        audioSourceRef.current = null;
        setHasAudio(false);
        return;
      }
      if (route === "aux" && prefsRef.current.auxId !== match.deviceId) {
        persistRef.current({ ...prefsRef.current, audioRoute: "aux", auxId: match.deviceId });
      }
      const raw = (withRate: boolean): MediaTrackConstraints => {
        const audio: MediaTrackConstraints & {
          googEchoCancellation?: boolean;
          googAutoGainControl?: boolean;
          googNoiseSuppression?: boolean;
          googHighpassFilter?: boolean;
        } = {
          deviceId: { exact: match.deviceId },
          echoCancellation: false,
          noiseSuppression: false,
          autoGainControl: false,
          latency: { ideal: 0 },
          googEchoCancellation: false,
          googAutoGainControl: false,
          googNoiseSuppression: false,
          googHighpassFilter: false,
        };
        if (withRate) {
          audio.channelCount = 2;
          audio.sampleRate = 48000;
          audio.sampleSize = 16;
        }
        return audio;
      };
      const attempts: MediaStreamConstraints[] = [
        { audio: raw(true), video: false },
        { audio: raw(false), video: false },
      ];
      let audioStream: MediaStream | null = null;
      for (const constraints of attempts) {
        try {
          audioStream = await navigator.mediaDevices.getUserMedia(constraints);
          break;
        } catch (error) {
          if (isDenied(error)) break;
        }
      }
      if (!audioStream || dead || token !== gen) {
        audioStream?.getTracks().forEach((track) => track.stop());
        if (!dead && token === gen && !deviceMenuOpen.current) setHasAudio(false);
        return;
      }
      audioStreamRef.current?.getTracks().forEach((track) => track.stop());
      audioStreamRef.current = audioStream;
      audioSourceRef.current?.disconnect();
      const audioTrack = audioStream.getAudioTracks()[0];
      await audioTrack
        ?.applyConstraints({
          echoCancellation: false,
          noiseSuppression: false,
          autoGainControl: false,
          latency: { ideal: 0 },
        })
        .catch(() => {});
      const reported = audioTrack?.getSettings().sampleRate;
      const sampleRate = reported === 44100 || reported === 48000 ? reported : undefined;
      const Ctx = window.AudioContext;
      let ctx = audioCtxRef.current;
      if (ctx && sampleRate && ctx.sampleRate !== sampleRate) {
        await ctx.close().catch(() => {});
        audioCtxRef.current = null;
        gainRef.current = null;
        delayRef.current = null;
        postRef.current = null;
        mixRef.current = null;
        ctx = null;
      }
      if (!ctx || ctx.state === "closed") {
        try {
          ctx = new Ctx({ latencyHint: 0, sampleRate });
        } catch {
          ctx = new Ctx({ latencyHint: 0 });
        }
        const gain = ctx.createGain();
        const post = ctx.createGain();
        const delay = ctx.createDelay(0.35);
        const mix = buildMix(ctx);
        delay.delayTime.value = Math.max(0, prefsRef.current.syncMs) / 1000;
        delay.connect(post);
        mix.output.connect(gain);
        post.connect(prefsRef.current.mix ? mix.input : gain);
        gain.connect(ctx.destination);
        audioCtxRef.current = ctx;
        gainRef.current = gain;
        postRef.current = post;
        mixRef.current = mix;
        delayRef.current = delay;
      }
      const gain = gainRef.current;
      if (!gain) return;
      gain.gain.value = traySilent || prefsRef.current.muted ? 0 : prefsRef.current.volume;
      const source = ctx.createMediaStreamSource(audioStream);
      source.connect(prefsRef.current.syncMs > 0 && delayRef.current ? delayRef.current : (postRef.current ?? gain));
      audioSourceRef.current = source;
      if (ctx.state === "suspended") await ctx.resume().catch(() => {});
      setHasAudio(true);
    }

    attachRef.current = () => {
      const track = streamRef.current?.getVideoTracks()[0];
      void attachAudio(track?.getSettings().groupId, gen, track?.label || "");
    };

    const stored = loadPrefs();
    setSystemSounds(stored.chime);
    prefsRef.current = stored;
    setPrefs(stored);
    runRef.current = (gesture, forceId) => {
      void run(gesture, forceId);
    };
    void run(false);

    const onChange = () => {
      if (holdGuide.current) return;
      if (manualCut.current) {
        void releaseCutIfGone();
        return;
      }
      if (!streamRef.current) {
        void run(false);
        return;
      }
      const live = audioStreamRef.current?.getAudioTracks().some((track) => track.readyState === "live");
      if (!live) {
        const track = streamRef.current.getVideoTracks()[0];
        const settings = track?.getSettings();
        void attachAudio(settings?.groupId, gen, track?.label || "");
        return;
      }
      void navigator.mediaDevices.enumerateDevices().then((all) => {
        if (!dead && !deviceMenuOpen.current) setAudioIns(all.filter((device) => device.kind === "audioinput" && device.deviceId));
      });
    };
    navigator.mediaDevices?.addEventListener("devicechange", onChange);
    const stopArrive = desktopBridge()?.onVitaArrive?.(() => {
      dismissedRef.current = false;
      hadDeviceRef.current = false;
      holdGuide.current = false;
      manualCut.current = false;
      dockingRef.current = true;
      setDocking(true);
      window.setTimeout(() => runRef.current(false), 300);
      window.setTimeout(() => {
        if (!streamRef.current) runRef.current(false);
      }, 1200);
    });
    async function releaseCutIfGone() {
      if (!manualCut.current) return;
      const cameras = await listCams();
      const id = prefsRef.current.deviceId;
      const present = id
        ? cameras.some((cam) => cam.deviceId === id && !isBuiltin(cam.label || ""))
        : cameras.some((cam) => !isBuiltin(cam.label || ""));
      if (!present) manualCut.current = false;
    }

    const timer = window.setInterval(() => {
      if (holdGuide.current) return;
      if (manualCut.current) {
        void releaseCutIfGone();
        return;
      }
      if (!streamRef.current) void run(false);
    }, 2000);
    const onFull = () => {
      if (desktopBridge()) return;
      setMode(document.fullscreenElement ? "exclusive" : "window");
    };
    document.addEventListener("fullscreenchange", onFull);
    const stopMode = desktopBridge()?.onDisplayMode?.((next) => {
      if (isMode(next)) setMode(next);
    });

    return () => {
      dead = true;
      gen += 1;
      window.clearInterval(timer);
      navigator.mediaDevices?.removeEventListener("devicechange", onChange);
      stopArrive?.();
      document.removeEventListener("fullscreenchange", onFull);
      stopMode?.();
      stopStream();
    };
  }, []);

  useEffect(() => {
    const video = videoRef.current;
    const stream = streamRef.current;
    if (!video || !stream) return;
    if (video.srcObject !== stream) video.srcObject = stream;
    void video.play().catch(() => {});
  }, [phase, streamGen]);

  useEffect(() => {
    if (phase !== "live") {
      setLiveFrames(false);
      return;
    }
    const track = streamRef.current?.getVideoTracks()[0];
    const canvas = liveCanvasRef.current;
    const Processor = (
      window as unknown as {
        MediaStreamTrackProcessor?: new (init: { track: MediaStreamTrack; maxBufferSize?: number }) => {
          readable: ReadableStream<VideoFrame>;
        };
      }
    ).MediaStreamTrackProcessor;
    if (!track || !canvas || !Processor) return;
    const ctx = canvas.getContext("2d", { alpha: false, desynchronized: true });
    if (!ctx) return;
    let reader: ReadableStreamDefaultReader<VideoFrame>;
    try {
      reader = new Processor({ track, maxBufferSize: 1 }).readable.getReader();
    } catch {
      return;
    }
    let dead = false;
    setLiveFrames(true);
    const pump = async () => {
      while (!dead) {
        let next: ReadableStreamReadResult<VideoFrame>;
        try {
          next = await reader.read();
        } catch {
          break;
        }
        if (next.done || !next.value) break;
        const frame = next.value;
        if (dead) {
          frame.close();
          break;
        }
        const width = frame.displayWidth || frame.codedWidth;
        const height = frame.displayHeight || frame.codedHeight;
        if (width && height && (canvas.width !== width || canvas.height !== height)) {
          canvas.width = width;
          canvas.height = height;
        }
        ctx.drawImage(frame, 0, 0, canvas.width, canvas.height);
        liveStamp.current = performance.now();
        frame.close();
      }
    };
    void pump();
    return () => {
      dead = true;
      setLiveFrames(false);
      void reader.cancel().catch(() => {});
    };
  }, [phase, streamGen]);

  useEffect(() => {
    if (phase !== "live") return;
    const video = videoRef.current;
    if (!video) return;
    let seenFrame = false;
    let showing = false;
    let lastFrame = performance.now();
    let frames = 0;
    let last = performance.now();
    let stopped = false;
    let handle = 0;
    const videoWithFrame = video as HTMLVideoElement & {
      requestVideoFrameCallback?: (cb: () => void) => number;
      cancelVideoFrameCallback?: (id: number) => void;
    };

    const tick = () => {
      if (stopped) return;
      const now = performance.now();
      seenFrame = true;
      if (dockingRef.current) {
        dockingRef.current = false;
        setDocking(false);
      }
      lastFrame = now;
      if (showing) {
        showing = false;
        setHeld(false);
      }
      frames += 1;
      if (now - last >= 1000) {
        setFps(frames);
        frames = 0;
        last = now;
      }
      if (videoWithFrame.requestVideoFrameCallback) {
        handle = videoWithFrame.requestVideoFrameCallback(tick);
      } else {
        handle = requestAnimationFrame(tick);
      }
    };

    const watch = window.setInterval(() => {
      if (stopped || !seenFrame) return;
      const track = streamRef.current?.getVideoTracks()[0];
      if (!track || track.readyState !== "live") return;
      if (performance.now() - lastFrame < 2000 || performance.now() - liveStamp.current < 2000) return;
      if (showing) return;
      showing = true;
      playSignalLost();
      setHeld(true);
    }, 400);

    if (videoWithFrame.requestVideoFrameCallback) {
      handle = videoWithFrame.requestVideoFrameCallback(tick);
    } else {
      handle = requestAnimationFrame(tick);
    }

    return () => {
      stopped = true;
      window.clearInterval(watch);
      videoWithFrame.cancelVideoFrameCallback?.(handle);
      cancelAnimationFrame(handle);
    };
  }, [phase, streamGen]);

  useEffect(() => {
    if (phase !== "live") return;
    const el = frameRef.current;
    if (!el) return;
    const measure = () => {
      const rect = el.getBoundingClientRect();
      setFrame({ w: rect.width, h: rect.height });
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(el);
    return () => observer.disconnect();
  }, [phase]);

  useEffect(() => {
    const onFs = (event: Event) => {
      const detail = (event as CustomEvent<string>).detail;
      if (isMode(detail)) setMode(detail);
    };
    window.addEventListener("vita-display-mode", onFs);
    return () => window.removeEventListener("vita-display-mode", onFs);
  }, []);

  useEffect(() => {
    const pictureActive =
      prefs.upscale !== "off" || !gradeIsDefault(prefs.grade) || prefs.range === "full" || prefs.colorblind;
    if (phase !== "live" || !pictureActive) return;
    const canvas = canvasRef.current;
    const video = videoRef.current;
    const live = liveFrames ? liveCanvasRef.current : null;
    if (!canvas || !video) return;
    enhanceControl.current.mode = prefs.upscale === "off" ? "grade" : prefs.upscale;
    enhanceControl.current.grade = () => prefsRef.current.grade;
    enhanceControl.current.range = () => prefsRef.current.range;
    enhanceControl.current.assist = () => prefsRef.current.colorblind;
    enhanceControl.current.captureFilters = () => prefsRef.current.captureFilters;
    return startEnhance(canvas, live && live.width ? live : video, enhanceControl.current);
  }, [phase, liveFrames, prefs.colorblind, prefs.upscale, prefs.range, prefs.grade.brightness === 0 && prefs.grade.contrast === 0 && prefs.grade.saturation === 0 && prefs.grade.sharpness === 0]);

  useEffect(() => {
    if (phase !== "live" || prefs.crt === "off") return;
    const canvas = crtCanvasRef.current;
    if (!canvas) return;
    return startCrt(
      canvas,
      () => {
        const delayed = syncCanvasRef.current;
        if (prefsRef.current.syncMs < 0 && delayed && delayed.width > 0) return delayed;
        const enhanced = processingRef.current ? canvasRef.current : null;
        if (enhanced && enhanced.width > 0) return enhanced;
        const live = liveCanvasRef.current;
        if (live && live.width > 0) return live;
        const video = videoRef.current;
        if (video && video.readyState >= 2 && video.videoWidth > 0) return video;
        return null;
      },
      () => (prefsRef.current.crt === "off" ? "scan" : prefsRef.current.crt),
      () => crtCropRef.current,
    );
  }, [phase, prefs.crt]);

  useEffect(() => {
    if (phase !== "live") {
      hudRef.current = true;
      setHud(true);
      return;
    }
    if (inputModeRef.current === "mouse") {
      hudRef.current = false;
      setHud(false);
    } else {
      hudRef.current = true;
      setHud(true);
    }
    let timer = 0;
    const hideLater = () => {
      window.clearTimeout(timer);
      if (inputModeRef.current !== "mouse" || hudDismissed.current) return;
      timer = window.setTimeout(() => {
        if (inputModeRef.current !== "mouse" || hudDismissed.current) return;
        hudRef.current = false;
        setHud(false);
      }, 3000);
    };
    const show = (event: Event) => {
      if (event instanceof MouseEvent && event.movementX === 0 && event.movementY === 0) return;
      hudDismissed.current = false;
      if (!hudRef.current) {
        hudRef.current = true;
        setHud(true);
      }
      hideLater();
    };
    const reveal = (event: Event) => {
      const target = event.target;
      if (target instanceof Element && target.closest("[data-hud-dismiss]")) return;
      if (inputModeRef.current !== "mouse") return;
      hudDismissed.current = false;
      hudRef.current = true;
      setHud(true);
      hideLater();
    };
    const opts = { capture: true, passive: true } as const;
    document.addEventListener("pointermove", show, opts);
    document.addEventListener("mousemove", show, opts);
    document.addEventListener("pointerdown", reveal, opts);
    document.addEventListener("touchstart", reveal, opts);
    return () => {
      window.clearTimeout(timer);
      document.removeEventListener("pointermove", show, opts);
      document.removeEventListener("mousemove", show, opts);
      document.removeEventListener("pointerdown", reveal, opts);
      document.removeEventListener("touchstart", reveal, opts);
    };
  }, [phase]);

  function moveGuide(step: number) {
    playScroll();
    const entries = navGuide();
    const next = (guideIndexRef.current + step + entries.length) % entries.length;
    guideIndexRef.current = next;
    setGuideIndex(next);
    const id = entries[next];
    if (id) scrollFocus(id);
  }

  function moveWait(step: number) {
    playScroll();
    const next = (waitIndexRef.current + step + 3) % 3;
    waitIndexRef.current = next;
    setWaitIndex(next);
    scrollFocus(`wait-${next}`);
  }

  function movePicture(step: number) {
    playScroll();
    const count = GRADE_ROWS.length + 1;
    const next = (pictureIndexRef.current + step + count) % count;
    pictureIndexRef.current = next;
    setPictureIndex(next);
    scrollFocus(next >= GRADE_ROWS.length ? "grade-reset" : `grade-${next}`);
  }

  function nudgePicture(delta: number) {
    playSelect();
    const row = GRADE_ROWS[pictureIndexRef.current];
    if (!row) {
      persist({ ...prefsRef.current, grade: DEFAULT_GRADE });
      return;
    }
    const value = Math.max(row.min, Math.min(row.max, prefsRef.current.grade[row.key] + delta));
    persist({ ...prefsRef.current, grade: { ...prefsRef.current.grade, [row.key]: value } });
  }

  function nudgeSync(delta: number) {
    playSelect();
    const syncMs = Math.max(-300, Math.min(300, prefsRef.current.syncMs + delta));
    persist({ ...prefsRef.current, syncMs });
  }

  function closeAdjust() {
    if (pictureOpenRef.current) {
      pictureOpenRef.current = false;
      setPictureOpen(false);
      playPanelClose();
    }
    if (syncOpenRef.current) {
      syncOpenRef.current = false;
      setSyncOpen(false);
      playPanelClose();
    }
  }

  function activateGuide() {
    const item = navGuide()[guideIndexRef.current];
    if (item === "theme") {
      playTheme();
      persist({ ...prefsRef.current, theme: nextTheme(prefsRef.current.theme) });
    } else if (item === "issues") {
      playSelect();
      openGithub("https://github.com/BulbaTrainerYT/vita-dock-app/issues/new");
    } else if (item === "start") {
      playStartStream();
      runRef.current(true);
    } else if (item === "sounds") {
      toggleSystemSounds();
    } else if (item === "recordings") {
      playSelect();
      void openMediaFolder("recordings");
    } else if (item === "change-recordings") {
      playSelect();
      void pickMediaFolder("recordings");
    } else if (item === "shots") {
      playSelect();
      void openMediaFolder("screenshots");
    } else if (item === "change-shots") {
      playSelect();
      void pickMediaFolder("screenshots");
    } else if (item === "device") {
      const list = camsRef.current.filter((cam) => cam.deviceId);
      if (!list.length) return;
      playUpscale();
      const current = list.findIndex((cam) => cam.deviceId === prefsRef.current.deviceId);
      const next = list[(current + 1) % list.length];
      persist({ ...prefsRef.current, deviceId: next.deviceId, locked: true, seen: true });
      runRef.current(true, next.deviceId);
    } else if (item === "forget") {
      playSelect();
      persist({ ...prefsRef.current, deviceId: null, locked: false });
    } else if (item === "display") {
      stepBootDisplay(1);
    }
  }

  function nudgeGuide(step: number) {
    const item = navGuide()[guideIndexRef.current];
    if (item === "theme") {
      playTheme();
      persist({ ...prefsRef.current, theme: stepTheme(prefsRef.current.theme, step) });
      return;
    }
    if (item === "sounds") {
      toggleSystemSounds();
      return;
    }
    if (item === "device") {
      const list = camsRef.current.filter((cam) => cam.deviceId);
      if (!list.length) return;
      playUpscale();
      const current = Math.max(0, list.findIndex((cam) => cam.deviceId === prefsRef.current.deviceId));
      const next = list[(current + step + list.length) % list.length];
      persist({ ...prefsRef.current, deviceId: next.deviceId, locked: true, seen: true });
      return;
    }
    if (item === "display") stepBootDisplay(step);
  }

  function activateWait() {
    if (waitIndexRef.current === 0) {
      playSelect();
      persist({ ...prefsRef.current, seen: false });
      setPhase("guide");
    } else if (waitIndexRef.current === 1) {
      playTheme();
      persist({ ...prefsRef.current, theme: nextTheme(prefsRef.current.theme) });
    } else {
      toggleSystemSounds();
    }
  }

  function openSetupFromAsleep() {
    playEnterMenu();
    holdGuide.current = true;
    manualCut.current = false;
    setHeld(false);
    setBusy(false);
    setPhase("guide");
  }

  function showHudForInput() {
    hudDismissed.current = false;
    if (phaseRef.current !== "live") return;
    if (!hudRef.current) {
      hudRef.current = true;
      setHud(true);
    }
  }

  function dismissHud() {
    hudDismissed.current = true;
    hudRef.current = false;
    setHud(false);
  }

  function noteKeys() {
    showHudForInput();
    const active = document.activeElement;
    if (active instanceof HTMLElement && active.tagName === "BUTTON") active.blur();
    if (inputModeRef.current === "keys") return;
    inputModeRef.current = "keys";
    setInputMode("keys");
    setPromptMode("keys");
  }

  function notePad() {
    showHudForInput();
    if (inputModeRef.current === "pad") return;
    inputModeRef.current = "pad";
    setInputMode("pad");
    setPromptMode("pad");
  }

  function toggleMute() {
    const muted = !prefsRef.current.muted;
    persist({ ...prefsRef.current, muted });
    applyVolume(prefsRef.current.volume);
    if (muted) playMute();
    else playUnmute();
  }

  function aimBar(slot: BarSlot) {
    if (barSlotRef.current === slot) return;
    barSlotRef.current = slot;
    setBarSlot(slot);
  }

  function moveBar(dx: number, dy: number) {
    const rows = barRows(
      prefsRef.current,
      desktopBridge() != null && modeRef.current === "window",
      uiOnRef.current,
    );
    let row = rows.findIndex((line) => line.includes(barSlotRef.current));
    let col = 0;
    if (row < 0) row = rows.length - 1;
    else col = Math.max(0, rows[row].indexOf(barSlotRef.current));
    const prevLen = rows[row].length;
    if (dy) {
      const ratio = prevLen <= 1 ? 0 : col / (prevLen - 1);
      row = (row + dy + rows.length) % rows.length;
      const line = rows[row];
      col = line.length <= 1 ? 0 : Math.round(ratio * (line.length - 1));
    }
    const line = rows[row];
    if (dx) col = (Math.min(col, line.length - 1) + dx + line.length) % line.length;
    else col = Math.min(col, line.length - 1);
    const next = line[col];
    if (!next || next === barSlotRef.current) return;
    playScroll();
    barSlotRef.current = next;
    setBarSlot(next);
    scrollFocus(`bar-${next}`);
  }

  function cycleDevice(step: number) {
    const list = camsRef.current.filter((cam) => cam.deviceId);
    if (!list.length) return;
    const current = list.findIndex((cam) => cam.deviceId === prefsRef.current.deviceId);
    const base = current < 0 ? -1 : current;
    const next = list[(base + step + list.length * 2) % list.length];
    if (!next || next.deviceId === prefsRef.current.deviceId) return;
    playUpscale();
    persist({ ...prefsRef.current, deviceId: next.deviceId, locked: true, seen: true });
    runRef.current(true, next.deviceId);
  }

  function cycleAux(step: number) {
    const groupId = streamRef.current?.getVideoTracks()[0]?.getSettings().groupId;
    const list = auxInputs(audioInsRef.current, groupId);
    if (!list.length) return;
    const current = list.findIndex((device) => device.deviceId === prefsRef.current.auxId);
    const base = current < 0 ? -1 : current;
    const next = list[(base + step + list.length * 2) % list.length];
    if (!next || next.deviceId === prefsRef.current.auxId) return;
    playSelect();
    persist({ ...prefsRef.current, audioRoute: "aux", auxId: next.deviceId });
    attachRef.current();
  }

  function togglePicturePanel() {
    if (pictureOpenRef.current) {
      pictureOpenRef.current = false;
      setPictureOpen(false);
      playPanelClose();
      return;
    }
    pictureOpenRef.current = true;
    setPictureOpen(true);
    playPanelOpen();
    pictureIndexRef.current = 0;
    setPictureIndex(0);
  }

  function toggleSyncPanel() {
    if (syncOpenRef.current) {
      syncOpenRef.current = false;
      setSyncOpen(false);
      playPanelClose();
      return;
    }
    syncOpenRef.current = true;
    setSyncOpen(true);
    playPanelOpen();
  }

  function toggleMix() {
    const mix = !prefsRef.current.mix;
    persist({ ...prefsRef.current, mix });
    applyMix(mix);
    if (mix) {
      playMixOn();
      setMixOffFlash(0);
      setMixFlash((n) => n + 1);
    } else {
      playMixOff();
      setMixFlash(0);
      setMixOffFlash((n) => n + 1);
    }
  }

  function toggleUi() {
    playCursor();
    const next = !uiOnRef.current;
    uiOnRef.current = next;
    if (next) {
      hudDismissed.current = false;
      hudRef.current = true;
      setHud(true);
    } else {
      pictureOpenRef.current = false;
      syncOpenRef.current = false;
      setPictureOpen(false);
      setSyncOpen(false);
      setVolumeOpen(false);
      barSlotRef.current = "ui";
      setBarSlot("ui");
    }
    setUiOn(next);
  }

  function activateBar() {
    const slot = barSlotRef.current;
    if (slot === "device") cycleDevice(1);
    else if (slot === "capture") cycleCapture(true);
    else if (slot === "fit") {
      playCursor();
      const fit = nextFit(prefsRef.current.fit);
      persist({ ...prefsRef.current, fit });
    } else if (slot === "ai") {
      playUpscale();
      persist({ ...prefsRef.current, upscale: nextUpscale(prefsRef.current.upscale) });
    } else if (slot === "picture") togglePicturePanel();
    else if (slot === "audio") {
      playAudioSwap();
      const audioRoute = prefsRef.current.audioRoute === "aux" ? "usb" : "aux";
      persist({ ...prefsRef.current, audioRoute });
      attachRef.current();
    } else if (slot === "aux") cycleAux(1);
    else if (slot === "mute") toggleMute();
    else if (slot === "shot") snapshot();
    else if (slot === "recres") cycleRecordSize();
    else if (slot === "record") toggleRecording();
    else if (slot === "full") chooseMode(modeRef.current === "window" ? "borderless" : "window");
    else if (slot === "disconnect") cutStream();
    else if (slot === "sync") toggleSyncPanel();
    else if (slot === "mix") toggleMix();
    else if (slot === "min") desktopBridge()?.minimize();
    else if (slot === "close") desktopBridge()?.close();
    else if (slot === "ui") toggleUi();
  }

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      const tag = (event.target as HTMLElement | null)?.tagName;
      if (tag === "INPUT" || tag === "SELECT" || tag === "TEXTAREA") return;
      noteKeys();
      const phaseNow = phaseRef.current;
      if (event.key === " " || event.code === "Space") {
        event.preventDefault();
        if (phaseNow !== "live") {
          playStartStream();
          holdGuide.current = false;
          manualCut.current = false;
          runRef.current(true);
        }
        return;
      }
      if (phaseNow === "guide" || phaseNow === "wait" || phaseNow === "asleep") {
        if (event.key === "ArrowUp") {
          event.preventDefault();
          if (phaseNow === "guide") moveGuide(-1);
          else if (phaseNow === "wait") moveWait(-1);
        } else if (event.key === "ArrowDown") {
          event.preventDefault();
          if (phaseNow === "guide") moveGuide(1);
          else if (phaseNow === "wait") moveWait(1);
        } else if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
          event.preventDefault();
          const step = event.key === "ArrowLeft" ? -1 : 1;
          if (phaseNow === "guide") nudgeGuide(step);
          else if (phaseNow === "wait" && waitIndexRef.current === 1) {
            playTheme();
            persist({ ...prefsRef.current, theme: stepTheme(prefsRef.current.theme, step) });
          } else if (phaseNow === "wait" && waitIndexRef.current === 2) {
            toggleSystemSounds();
          }
        } else if (event.key === "Enter") {
          event.preventDefault();
          if (phaseNow === "guide") activateGuide();
          else if (phaseNow === "wait") activateWait();
          else openSetupFromAsleep();
        }
        return;
      }
      if (event.key === "m" || event.key === "M") {
        event.preventDefault();
        aimBar("mute");
        toggleMute();
        return;
      }
      if (event.key === "Tab") {
        event.preventDefault();
        if (pictureOpenRef.current || syncOpenRef.current) closeAdjust();
        else toggleMenu();
        return;
      }
      if (pictureOpenRef.current || syncOpenRef.current) {
        if (event.key === "Escape") {
          event.preventDefault();
          closeAdjust();
          return;
        }
        if (pictureOpenRef.current) {
          if (event.key === "ArrowUp") {
            event.preventDefault();
            movePicture(-1);
          } else if (event.key === "ArrowDown") {
            event.preventDefault();
            movePicture(1);
          } else if (event.key === "ArrowLeft") {
            event.preventDefault();
            nudgePicture(event.shiftKey ? -1 : -5);
          } else if (event.key === "ArrowRight") {
            event.preventDefault();
            nudgePicture(event.shiftKey ? 1 : 5);
          } else if (event.key === "Enter" && pictureIndexRef.current >= GRADE_ROWS.length) {
            event.preventDefault();
            playSelect();
            persist({ ...prefsRef.current, grade: DEFAULT_GRADE });
          }
        } else if (syncOpenRef.current && event.key === "ArrowLeft") {
          event.preventDefault();
          nudgeSync(event.shiftKey ? -10 : -10);
        } else if (syncOpenRef.current && event.key === "ArrowRight") {
          event.preventDefault();
          nudgeSync(10);
        }
        return;
      }
      if (menuRef.current) {
        if (event.key === "Escape") {
          event.preventDefault();
          closeMenu();
          return;
        }
        if (event.key === "ArrowUp") {
          event.preventDefault();
          moveMenu(-1);
          return;
        }
        if (event.key === "ArrowDown") {
          event.preventDefault();
          moveMenu(1);
          return;
        }
        if (event.key === "Enter" || event.key === "ArrowLeft" || event.key === "ArrowRight") {
          event.preventDefault();
          activateMenu(true);
          return;
        }
      }
      if (event.key === "Escape" && fullRef.current) {
        event.preventDefault();
        chooseMode("window");
      } else if (event.key === "f" || event.key === "F") {
        event.preventDefault();
        aimBar("full");
        chooseMode(modeRef.current === "window" ? "borderless" : "window");
      } else if (event.key === "s" || event.key === "S") {
        event.preventDefault();
        aimBar("shot");
        snapshot();
      } else if (event.key === "r" || event.key === "R") {
        event.preventDefault();
        aimBar("record");
        toggleRecording();
      } else if (event.key === "u" || event.key === "U") {
        event.preventDefault();
        aimBar("ai");
        playUpscale();
        persist({ ...prefsRef.current, upscale: nextUpscale(prefsRef.current.upscale) });
      } else if (event.key === "ArrowLeft") {
        event.preventDefault();
        moveBar(-1, 0);
      } else if (event.key === "ArrowRight") {
        event.preventDefault();
        moveBar(1, 0);
      } else if (event.key === "ArrowUp") {
        event.preventDefault();
        moveBar(0, -1);
      } else if (event.key === "ArrowDown") {
        event.preventDefault();
        moveBar(0, 1);
      } else if (event.key === "Enter") {
        event.preventDefault();
        activateBar();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  useEffect(() => {
    const onPointer = (event: PointerEvent) => {
      if (event.pointerType !== "mouse") return;
      const target = event.target instanceof Element ? event.target : null;
      if (target?.closest("[data-hud-dismiss]")) return;
      const onHud = Boolean(target?.closest("[data-hud]"));
      const wasMouse = inputModeRef.current === "mouse";
      if (!wasMouse) {
        inputModeRef.current = "mouse";
        setInputMode("mouse");
        if (!onHud) dismissHud();
      }
    };
    document.addEventListener("pointerdown", onPointer, true);
    return () => document.removeEventListener("pointerdown", onPointer, true);
  }, []);

  useEffect(() => {
    let raf = 0;
    const held = new Set<string>();
    const nextFire = new Map<string, number>();
    const edge = (name: string, on: boolean) => {
      if (on && !held.has(name)) {
        held.add(name);
        return true;
      }
      if (!on) held.delete(name);
      return false;
    };
    const repeat = (name: string, on: boolean, now: number) => {
      if (!on) {
        nextFire.delete(name);
        return false;
      }
      const due = nextFire.get(name) ?? 0;
      if (now < due) return false;
      nextFire.set(name, now + (due === 0 ? 360 : 140));
      return true;
    };
    const tick = () => {
      const now = performance.now();
      const pads = navigator.getGamepads?.() ?? [];
      let upOn = false;
      let downOn = false;
      let leftOn = false;
      let rightOn = false;
      let acceptOn = false;
      let backOn = false;
      let menuOn = false;
      let family: "xbox" | "play" | "both" | null = null;
      for (const pad of pads) {
        if (!pad) continue;
        const read = readPad(pad);
        upOn = upOn || read.up;
        downOn = downOn || read.down;
        leftOn = leftOn || read.left;
        rightOn = rightOn || read.right;
        acceptOn = acceptOn || read.accept;
        backOn = backOn || read.back;
        menuOn = menuOn || read.menu;
        if (read.up || read.down || read.left || read.right || read.accept || read.back || read.menu) {
          const kind = padFamily(pad.id);
          family = family && family !== kind ? "both" : family ?? kind;
        }
      }
      if (family && padKindRef.current !== family) {
        padKindRef.current = family;
        setPadKind(family);
      }
      const up = repeat("up", upOn, now);
      const downPad = repeat("down", downOn, now);
      const left = repeat("left", leftOn, now);
      const right = repeat("right", rightOn, now);
      const accept = edge("a", acceptOn);
      const back = edge("b", backOn);
      const start = edge("start", menuOn);
      if (upOn || downOn || leftOn || rightOn || acceptOn || backOn || menuOn) notePad();
      const phaseNow = phaseRef.current;
        if (phaseNow === "guide") {
          if (up) moveGuide(-1);
          if (downPad) moveGuide(1);
          if (left) nudgeGuide(-1);
          if (right) nudgeGuide(1);
          if (accept || start) activateGuide();
        } else if (phaseNow === "wait") {
          if (up) moveWait(-1);
          if (downPad) moveWait(1);
          if (left && waitIndexRef.current === 1) {
            playTheme();
            persist({ ...prefsRef.current, theme: stepTheme(prefsRef.current.theme, -1) });
          }
          if (right && waitIndexRef.current === 1) {
            playTheme();
            persist({ ...prefsRef.current, theme: stepTheme(prefsRef.current.theme, 1) });
          }
          if ((left || right) && waitIndexRef.current === 2) toggleSystemSounds();
          if (accept || start) activateWait();
        } else if (phaseNow === "asleep") {
          if (accept || start || back) openSetupFromAsleep();
        } else if (phaseNow === "live") {
          if (pictureOpenRef.current || syncOpenRef.current) {
            if (back || start) closeAdjust();
            else if (pictureOpenRef.current) {
              if (up) movePicture(-1);
              if (downPad) movePicture(1);
              if (left) nudgePicture(-5);
              if (right) nudgePicture(5);
              if (accept && pictureIndexRef.current >= GRADE_ROWS.length) {
                playSelect();
                persist({ ...prefsRef.current, grade: DEFAULT_GRADE });
              }
            } else if (syncOpenRef.current) {
              if (left) nudgeSync(-10);
              if (right) nudgeSync(10);
            }
          } else {
            if (start) toggleMenu();
            if (menuRef.current) {
              if (up) moveMenu(-1);
              if (downPad) moveMenu(1);
              if (left || right || accept) activateMenu(true);
              if (back) closeMenu();
            } else {
              if (up) moveBar(0, -1);
              if (downPad) moveBar(0, 1);
              if (left) moveBar(-1, 0);
              if (right) moveBar(1, 0);
              if (accept) activateBar();
            }
          }
        }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, []);

  useEffect(() => {
    const bridge = desktopBridge();
    if (!bridge?.onProjector || !bridge.sendProjectorFrame) return;
    let on = false;
    let busy = false;
    let timer = 0;
    const scratch = document.createElement("canvas");
    const ctx = scratch.getContext("2d", { alpha: false });
    const pump = () => {
      if (!on || busy || !ctx || phaseRef.current !== "live") return;
      const prefsNow = prefsRef.current;
      const graded =
        prefsNow.upscale !== "off" ||
        !gradeIsDefault(prefsNow.grade) ||
        prefsNow.range === "full" ||
        prefsNow.colorblind;
      const sync = syncCanvasRef.current;
      const enhance = canvasRef.current;
      const live = liveCanvasRef.current;
      const video = videoRef.current;
      const base =
        prefsNow.syncMs < 0 && sync && sync.width > 0
          ? sync
          : graded && enhance && enhance.width > 0
            ? enhance
            : live && live.width > 0
              ? live
              : video && video.videoWidth > 0
                ? video
                : null;
      if (!base) return;
      const sw = base instanceof HTMLVideoElement ? base.videoWidth : base.width;
      const sh = base instanceof HTMLVideoElement ? base.videoHeight : base.height;
      if (!sw || !sh) return;
      const scale = sw > 1920 ? 1920 / sw : 1;
      const w = Math.max(2, Math.round(sw * scale));
      const h = Math.max(2, Math.round(sh * scale));
      if (scratch.width !== w) scratch.width = w;
      if (scratch.height !== h) scratch.height = h;
      ctx.drawImage(base, 0, 0, w, h);
      const crt = crtCanvasRef.current;
      if (prefsNow.crt !== "off" && crt && crt.width > 0) ctx.drawImage(crt, 0, 0, w, h);
      busy = true;
      scratch.toBlob((blob) => {
        busy = false;
        if (!blob || !on) return;
        void blob.arrayBuffer().then((buffer) => {
          if (!on) return;
          bridge.sendProjectorFrame?.(new Uint8Array(buffer));
        });
      }, "image/jpeg", 0.82);
    };
    const stop = bridge.onProjector((active) => {
      on = active;
      if (!active) setProjectorId(null);
      window.clearInterval(timer);
      timer = 0;
      if (active) {
        pump();
        timer = window.setInterval(pump, 40);
      }
    });
    return () => {
      on = false;
      window.clearInterval(timer);
      stop();
    };
  }, []);

  function chooseMode(next: DisplayMode) {
    playCursor();
    const bridge = desktopBridge();
    if (bridge) {
      void bridge.setDisplayMode(next).then((value) => {
        if (isMode(value)) setMode(value);
      });
      return;
    }
    const target = frameRef.current ?? document.documentElement;
    if (next === "window") {
      void document.exitFullscreen?.();
      return;
    }
    void target.requestFullscreen?.().catch(() => {});
  }

  enhanceControl.current.wantsMaster = () => wantsMasterRef.current;
  enhanceControl.current.onMaster = (canvas) => {
    masterRef.current = canvas;
    if (recordingRef.current && processingRef.current) blitRecord(canvas);
    if (!snapOnceRef.current) return;
    snapOnceRef.current = false;
    wantsMasterRef.current = recordingRef.current && processingRef.current;
    saveShotFrom(canvas);
  };

  function saveShotFrom(source: CanvasImageSource) {
    const size = sourceSize(source);
    if (!size.w || !size.h) return;
    const canvas = document.createElement("canvas");
    const crt = prefsRef.current.captureFilters ? prefsRef.current.crt : "off";
    if (crt === "off") {
      canvas.width = size.w;
      canvas.height = size.h;
      canvas.getContext("2d")?.drawImage(source, 0, 0);
    } else paintCrt(canvas, source, crt, crtCropRef.current);
    canvas.toBlob((blob) => {
      if (!blob) return;
      const name = `vita-dock-${clipStamp()}-${String(Date.now() % 1000).padStart(3, "0")}.png`;
      const bridge = desktopBridge();
      if (bridge?.saveShot) {
        void blob.arrayBuffer().then((buffer) =>
          bridge.saveShot?.(name, new Uint8Array(buffer), prefsRef.current.shotDir ?? ""),
        );
        return;
      }
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = name;
      link.click();
      URL.revokeObjectURL(url);
    }, "image/png");
  }

  function blitRecord(source: CanvasImageSource) {
    const target = exportRef.current;
    if (!target?.width || !target.height) return;
    const ctx = target.getContext("2d");
    if (!ctx) return;
    const crt = prefsRef.current.captureFilters ? prefsRef.current.crt : "off";
    if (crt === "off") {
      ctx.drawImage(source, 0, 0, target.width, target.height);
    } else {
      const scratch = crtScratchRef.current ?? (crtScratchRef.current = document.createElement("canvas"));
      paintCrt(scratch, source, crt, crtCropRef.current);
      ctx.drawImage(scratch, 0, 0, target.width, target.height);
    }
    const track = recordTrack.current;
    if (!track?.requestFrame) return;
    const now = performance.now();
    const minGap = 1000 / recordFpsRef.current - 4;
    if (now - recordStamp.current < minGap) return;
    recordStamp.current = now;
    track.requestFrame();
  }

  function snapshot() {
    const live = liveCanvasRef.current;
    const video = videoRef.current;
    if (processingRef.current) {
      playShutter();
      if (recordingRef.current && masterRef.current?.width) {
        saveShotFrom(masterRef.current);
        return;
      }
      snapOnceRef.current = true;
      wantsMasterRef.current = true;
      window.setTimeout(() => {
        if (!snapOnceRef.current) return;
        snapOnceRef.current = false;
        wantsMasterRef.current = recordingRef.current && processingRef.current;
        const fallback = canvasRef.current?.width ? canvasRef.current : video;
        if (fallback) saveShotFrom(fallback);
      }, 400);
      return;
    }
    const source = live && live.width ? live : video && video.videoWidth ? video : null;
    if (!source) return;
    playShutter();
    saveShotFrom(source);
  }

  function releaseRecordTap() {
    const dest = recordDest.current;
    recordDest.current = null;
    if (!dest) return;
    try {
      gainRef.current?.disconnect(dest);
    } catch {
      /* the audio graph was already rebuilt */
    }
  }

  async function finishClip(blob: Blob) {
    setRecNote("Converting…");
    let file = blob;
    if (!blob.type.includes("mp4")) {
      try {
        const mp4 = await webmToMp4(blob, recordBitsRef.current, recordFpsRef.current);
        if (mp4) file = mp4;
      } catch {
        /* keep the WebM if the MP4 encode fails */
      }
    }
    const ext = file.type.includes("mp4") ? "mp4" : "webm";
    const name = `vita-dock-${clipStamp()}.${ext}`;
    const bridge = desktopBridge();
    if (bridge?.saveClip) {
      try {
        const saved = await bridge.saveClip(name, new Uint8Array(await file.arrayBuffer()), prefsRef.current.recordDir ?? "");
        setRecNote(saved ? (ext === "mp4" ? "Saved" : "Saved as WebM") : "Could not save");
      } catch {
        setRecNote("Could not save");
      }
      return;
    }
    const url = URL.createObjectURL(file);
    const link = document.createElement("a");
    link.href = url;
    link.download = name;
    link.click();
    window.setTimeout(() => URL.revokeObjectURL(url), 4000);
    setRecNote(ext === "mp4" ? "Saved" : "Saved as WebM");
  }

  function stopRecording() {
    const rec = recorderRef.current;
    if (rec && rec.state !== "inactive") rec.stop();
  }

  function stopPlainPump() {
    const video = videoRef.current as (HTMLVideoElement & { cancelVideoFrameCallback?: (id: number) => void }) | null;
    if (plainKind.current === "rvfc") video?.cancelVideoFrameCallback?.(plainPump.current);
    else if (plainKind.current === "timer") window.clearTimeout(plainPump.current);
    else cancelAnimationFrame(plainPump.current);
    plainPump.current = 0;
  }

  function schedulePlain() {
    stopPlainPump();
    const fps = recordFpsRef.current;
    const video = videoRef.current as (HTMLVideoElement & { requestVideoFrameCallback?: (cb: () => void) => number }) | null;
    const tick = () => {
      if (!recordingRef.current) return;
      if (!processingRef.current) {
        const live = liveCanvasRef.current;
        const src = live && live.width ? live : videoRef.current;
        if (src) blitRecord(src);
      }
      if (video?.requestVideoFrameCallback) {
        plainKind.current = "rvfc";
        plainPump.current = video.requestVideoFrameCallback(tick);
      } else {
        plainKind.current = "timer";
        plainPump.current = window.setTimeout(tick, 1000 / fps);
      }
    };
    tick();
  }

  function mountExport(canvas: HTMLCanvasElement) {
    if (canvas.isConnected) return;
    canvas.setAttribute("aria-hidden", "true");
    canvas.style.position = "fixed";
    canvas.style.left = "-10000px";
    canvas.style.top = "0";
    canvas.style.pointerEvents = "none";
    document.body.appendChild(canvas);
  }

  function startRecording() {
    if (recorderRef.current || typeof MediaRecorder === "undefined") return;
    const video = streamRef.current?.getVideoTracks().find((track) => track.readyState === "live");
    const el = videoRef.current;
    if (!video || !el?.videoWidth || !el.videoHeight) return;
    const box = exportSize(el.videoWidth, el.videoHeight, recordTarget(prefsRef.current.upscale, prefsRef.current.recordSize));
    if (!box.w || !box.h) return;
    const canvas = exportRef.current ?? document.createElement("canvas");
    exportRef.current = canvas;
    canvas.width = Math.max(2, box.w - (box.w % 2));
    canvas.height = Math.max(2, box.h - (box.h % 2));
    mountExport(canvas);
    const live = liveCanvasRef.current;
    const seed =
      processingRef.current && prefsRef.current.captureFilters && canvasRef.current?.width
        ? canvasRef.current
        : live && live.width
          ? live
          : el;
    blitRecord(seed);
    recordTrack.current?.stop();
    const fps = prefsRef.current.capture === "sd60" || (video.getSettings().frameRate ?? 0) >= 50 ? 60 : 30;
    recordFpsRef.current = fps;
    recordStamp.current = 0;
    const captured = canvas.captureStream(0);
    const picture = captured.getVideoTracks()[0] as (MediaStreamTrack & { requestFrame?: () => void }) | undefined;
    if (!picture) {
      setRecNote("Could not record");
      return;
    }
    picture.enabled = true;
    recordTrack.current = picture;
    picture.requestFrame?.();
    const tracks: MediaStreamTrack[] = [picture];
    const gain = gainRef.current;
    const ctx = audioCtxRef.current;
    if (gain && ctx && ctx.state !== "closed") {
      const dest = ctx.createMediaStreamDestination();
      gain.connect(dest);
      recordDest.current = dest;
      const audio = dest.stream.getAudioTracks()[0];
      if (audio) tracks.push(audio);
    }
    const mime = clipMime(tracks.length > 1);
    const bits = recordBits(box.w, box.h, fps);
    recordBitsRef.current = bits;
    let rec: MediaRecorder;
    try {
      rec = new MediaRecorder(
        new MediaStream(tracks),
        mime ? { mimeType: mime, videoBitsPerSecond: bits, audioBitsPerSecond: 320_000 } : undefined,
      );
    } catch {
      try {
        rec = new MediaRecorder(new MediaStream(tracks));
      } catch {
        releaseRecordTap();
        setRecNote("Could not record");
        return;
      }
    }
    recordChunks.current = [];
    rec.ondataavailable = (event) => {
      if (event.data.size > 0) recordChunks.current.push(event.data);
    };
    rec.onstop = () => {
      playRecStop();
      recordingRef.current = false;
      wantsMasterRef.current = snapOnceRef.current;
      stopPlainPump();
      releaseRecordTap();
      recordTrack.current?.stop();
      recordTrack.current = null;
      const chunks = recordChunks.current;
      recordChunks.current = [];
      recorderRef.current = null;
      setRecording(false);
      if (!chunks.length) return;
      void finishClip(new Blob(chunks, { type: rec.mimeType || "video/webm" }));
    };
    const stopIfDead = () => {
      if (recorderRef.current === rec && rec.state !== "inactive") rec.stop();
    };
    video.addEventListener("ended", stopIfDead, { once: true });
    recordingRef.current = true;
    wantsMasterRef.current = processingRef.current;
    rec.start(1000);
    picture.requestFrame?.();
    recorderRef.current = rec;
    schedulePlain();
    setRecNote("");
    setRecSeconds(0);
    setRecording(true);
    playRecStart();
  }

  function cycleRecordSize() {
    playCursor();
    const recordSize = nextRecordSize(prefsRef.current.recordSize);
    persist({ ...prefsRef.current, recordSize });
    flash(recordSize === "match" ? "Current" : `Record ${recordSizeLabel(recordSize)}`);
  }

  function toggleRecording() {
    if (recorderRef.current && recorderRef.current.state !== "inactive") stopRecording();
    else startRecording();
  }

  const res =
    meta.width && meta.height
      ? `${meta.width}×${meta.height}`
      : native.w
        ? `${native.w}×${native.h}`
        : "—";
  const full = mode !== "window";
  const desktop = desktopBridge() != null;
  fullRef.current = full;
  modeRef.current = mode;
  hudRef.current = hud;
  const box =
    native.w > 0 && frame.w > 0 ? pictureBox(frame.w, frame.h, native.w, native.h, prefs.fit) : null;
  const pictureStyle: CSSProperties | undefined = box
    ? {
        left: box.left,
        top: box.top,
        width: box.width,
        height: box.height,
        maxWidth: "none",
        maxHeight: "none",
        objectFit: "fill",
      }
    : undefined;
  const crtStyle = pictureStyle;
  if (box && box.width > 0 && box.height > 0) {
    const pictureRatio = box.width / box.height;
    const target = prefs.aspect === "4:3" ? 4 / 3 : 16 / 9;
    if (pictureRatio > target) {
      const w = target / pictureRatio;
      crtCropRef.current = { x: (1 - w) / 2, y: 0, w, h: 1 };
    } else if (pictureRatio < target) {
      const h = pictureRatio / target;
      crtCropRef.current = { x: 0, y: (1 - h) / 2, w: 1, h };
    } else crtCropRef.current = { x: 0, y: 0, w: 1, h: 1 };
  }
  const processing =
    (prefs.upscale !== "off" || !gradeIsDefault(prefs.grade) || prefs.range === "full" || prefs.colorblind) && pictureStyle != null;
  processingRef.current = processing;
  syncRef.current = prefs.syncMs;
  const chrome = hud && uiOn;
  const onBar = (slot: BarSlot) => inputMode !== "mouse" && barSlot === slot;
  const selected =
    prefs.deviceId && cams.some((c) => c.deviceId === prefs.deviceId)
      ? prefs.deviceId
      : (cams[0]?.deviceId ?? "");

  return (
    <main className="absolute inset-0 overflow-hidden bg-bg text-fg">
      {desktop ? (
        <button
          type="button"
          aria-label="Close to tray"
          title="Close to tray"
          data-nav="bar-close"
          onClick={() => {
            dismissedRef.current = true;
            desktopBridge()?.close();
          }}
          onMouseEnter={() => aimBar("close")}
          onFocus={() => aimBar("close")}
          className={
            "fixed right-6 top-2 z-[90] inline-flex size-9 items-center justify-center rounded-md bg-black/55 text-white transition-opacity duration-500 hover:bg-black/80" +
            (phase === "live" ? (chrome ? " pointer-events-auto opacity-100" : " pointer-events-none opacity-0") : " pointer-events-auto opacity-100") +
            (phase === "live" && onBar("close") ? BAR_RING : "")
          }
          style={{ WebkitAppRegion: "no-drag" } as CSSProperties}
        >
          <X className="size-5" strokeWidth={2.5} />
        </button>
      ) : null}
      {docking ? <DockingScreen live={phase === "live"} /> : booting && phase !== "live" ? <BootScreen /> : null}
      {phase === "live" ? (
        <div
          ref={frameRef}
          className={"absolute inset-0 overflow-hidden bg-bg " + (hud ? "" : "cursor-none")}
          onContextMenu={(event) => {
            const target = event.target instanceof Element ? event.target : null;
            if (target?.closest("button, input, a, select, label")) return;
            event.preventDefault();
            desktopBridge()?.projectorMenu?.();
          }}
          onPointerDown={(event) => {
            if (event.button !== 0) return;
            const target = event.target instanceof Element ? event.target : null;
            if (target?.closest("button, input, a, select, label, [data-hud]")) return;
            playGlass();
          }}
        >
          <video
            ref={videoRef}
            className={
              "absolute bg-bg object-contain " +
              (pictureStyle ? "" : "inset-0 h-full w-full ") +
              (processing || liveFrames ? "opacity-0 " : "") +
              (hud ? "" : "cursor-none")
            }
            style={pictureStyle}
            playsInline
            muted
            autoPlay
            onLoadedMetadata={() => {
              const video = videoRef.current;
              if (!video) return;
              setNative({ w: video.videoWidth, h: video.videoHeight });
              setMeta((m) => ({
                ...m,
                width: video.videoWidth || m.width,
                height: video.videoHeight || m.height,
              }));
            }}
          />
          <canvas
            ref={liveCanvasRef}
            className={
              (liveFrames && !processing && prefs.syncMs >= 0 ? "absolute z-[8] " : "hidden ") + "bg-bg object-contain"
            }
            style={pictureStyle}
          />
          <canvas
            ref={canvasRef}
            className={
              (processing ? "absolute z-10 " : "hidden ") + "bg-bg object-contain"
            }
            style={pictureStyle}
          />
          <canvas
            ref={syncCanvasRef}
            className={(prefs.syncMs < 0 ? "absolute z-[15] " : "hidden ") + "bg-bg object-contain"}
            style={pictureStyle}
          />
          <canvas
            ref={crtCanvasRef}
            className={(prefs.crt !== "off" ? "pointer-events-none absolute z-20 " : "hidden ") + "object-fill"}
            style={crtStyle}
          />
          {switching ? (
            <div className="absolute inset-0 z-[25] flex flex-col items-center justify-center bg-black/60 text-white">
              <p className="font-mono text-sm tracking-widest">SWITCHING</p>
              <PadLoader className="mt-4" />
            </div>
          ) : null}
          {mixFlash > 0 ? (
            <img
              key={mixFlash}
              src={mixOn}
              alt=""
              className="mix-flash pointer-events-none absolute left-1/2 top-1/2 z-30 h-40 w-40"
              onAnimationEnd={() => setMixFlash(0)}
            />
          ) : null}
          {mixOffFlash > 0 ? (
            <p key={mixOffFlash} className="mix-flash-text pointer-events-none absolute left-1/2 top-1/2 z-30">
              NORMAL AUDIO
            </p>
          ) : null}
          {notice.id > 0 ? (
            <p key={notice.id} className="mix-flash-text dock-note pointer-events-none absolute left-1/2 top-1/2 z-30">
              {notice.text}
            </p>
          ) : null}
          <div
            data-hud
            className="pointer-events-none absolute inset-0 z-20 flex flex-col justify-between overflow-hidden p-4"
          >
            <div className="flex shrink-0 items-start gap-2 pr-14">
            <div className={(chrome ? "pointer-events-auto opacity-100" : "pointer-events-none opacity-0") + " flex min-w-0 flex-1 flex-wrap items-center gap-3 transition-opacity duration-500"}>
              <p
                className="font-mono text-xs tracking-widest text-primary"
                style={
                  {
                    textShadow: INFO_SHADOW,
                    ...(desktop && mode === "window" ? { WebkitAppRegion: "drag" } : {}),
                  } as CSSProperties
                }
              >
                <img
                  src={vitaWordmark}
                  alt="Vita Dock"
                  className="block h-[10px] w-[74px] object-contain"
                  style={prefs.theme === "static" ? { filter: SPACE_INK } : undefined}
                />
              </p>
              <span className="inline-flex items-center gap-2 font-mono text-xs text-live" style={{ textShadow: INFO_SHADOW }}>
                <span className="size-2 rounded-full bg-live motion-safe:animate-pulse" />
                LIVE
              </span>
              <span className="font-mono text-xs text-muted tabular-nums" style={{ textShadow: INFO_SHADOW }}>
                {res}
                {fps > 0 ? ` · ${fps} fps` : ""}
                {prefs.upscale === "off" ? "" : ` · ${upscaleName(prefs.upscale)} AI`}
                {hasAudio ? (prefs.audioRoute === "aux" ? " · aux" : " · usb") : ""}
              </span>
              {recording ? (
                <span className="inline-flex items-center gap-1.5 rounded-full bg-red-600 px-2 py-0.5 font-mono text-xs font-semibold tabular-nums text-white shadow-[0_0_12px_rgba(220,38,38,0.85)]">
                  <span className="size-2 rounded-full bg-white motion-safe:animate-pulse" />
                  REC {clock(recSeconds)}
                </span>
              ) : recNote ? (
                <span className="font-mono text-xs text-muted tabular-nums" style={{ textShadow: INFO_SHADOW }}>
                  · {recNote}
                </span>
              ) : null}
              <span className="min-w-0 truncate font-mono text-xs text-muted" style={{ textShadow: INFO_SHADOW }}>
                {meta.label}
              </span>
              <span className="ml-auto flex items-center gap-2" style={{ WebkitAppRegion: "no-drag" } as CSSProperties}>
                <span ref={syncMenuRef} className="relative">
                <HudButton
                  label="Audio Sync"
                  pressed={syncOpen || prefs.syncMs !== 0}
                  nav="bar-sync"
                  focused={onBar("sync")}
                  onAim={() => aimBar("sync")}
                  onClick={toggleSyncPanel}
                >
                  <AudioLines className="size-5" />
                  Audio Sync
                  {prefs.syncMs !== 0 ? (
                    <span className="font-mono text-xs tabular-nums">{prefs.syncMs > 0 ? `+${prefs.syncMs}` : prefs.syncMs}</span>
                  ) : null}
                </HudButton>
                {syncOpen ? (
                  <div className="absolute right-0 top-12 w-72 rounded-lg border border-border bg-surface/95 p-3 text-sm text-fg shadow-lg ring-2 ring-primary">
                    <p className="font-semibold">Audio Sync</p>
                    <p className="mt-1 text-xs text-muted">
                      {panelHint("sync", inputMode)}
                    </p>
                    <div className="mt-3 flex items-center gap-2">
                      <input
                        type="range"
                        min={-300}
                        max={300}
                        step={10}
                        aria-label="Audio Sync"
                        value={prefs.syncMs}
                        onChange={(event) => {
                          const syncMs = Number(event.target.value);
                          persist({ ...prefsRef.current, syncMs });
                          applySync(syncMs);
                        }}
                        className="min-w-0 flex-1 accent-primary"
                      />
                      <span className="w-14 text-right font-mono text-xs tabular-nums">
                        {prefs.syncMs > 0 ? `+${prefs.syncMs}` : prefs.syncMs} ms
                      </span>
                    </div>
                    <button
                      type="button"
                      className="mt-3 h-9 w-full rounded-lg border border-border"
                      onClick={() => {
                        persist({ ...prefsRef.current, syncMs: 0 });
                        applySync(0);
                      }}
                    >
                      Reset
                    </button>
                  </div>
                ) : null}
                </span>
                <HudButton
                  label={prefs.mix ? "Mix On" : "Mix Off"}
                  pressed={prefs.mix}
                  nav="bar-mix"
                  focused={onBar("mix")}
                  onAim={() => aimBar("mix")}
                  onClick={toggleMix}
                >
                  {prefs.mix ? "Mix On" : "Mix Off"}
                </HudButton>
                {desktop && mode === "window" ? (
                    <HudButton
                      label="Minimize"
                      nav="bar-min"
                      focused={onBar("min")}
                      onAim={() => aimBar("min")}
                      onClick={() => desktopBridge()?.minimize()}
                    >
                      <Minus className="size-5" />
                    </HudButton>
                ) : null}
              </span>
            </div>
            <button
              type="button"
              aria-pressed={uiOn}
              aria-label={uiOn ? "Hide the UI" : "Show the UI"}
              title={uiOn ? "Hide the UI" : "Show the UI"}
              onClick={toggleUi}
              onMouseEnter={() => aimBar("ui")}
              onFocus={() => aimBar("ui")}
              data-nav="bar-ui"
              className={
                (hud ? "pointer-events-auto opacity-100" : "pointer-events-none opacity-0") +
                " relative inline-flex h-11 shrink-0 items-center justify-center rounded-lg border px-3 text-sm font-semibold transition-opacity duration-500 " +
                (uiOn ? "border-border bg-surface text-fg" : "border-red-700 bg-red-600 text-white") +
                (onBar("ui") ? BAR_RING : "")
              }
            >
              <span className="relative">
                UI
                {uiOn ? null : (
                  <span className="absolute -inset-x-1 top-1/2 h-0.5 -translate-y-1/2 -rotate-45 bg-white" />
                )}
              </span>
            </button>
            </div>
            <div className={(chrome ? "pointer-events-auto opacity-100" : "pointer-events-none opacity-0") + " flex shrink-0 flex-col items-start gap-2 transition-opacity duration-500"}>
            {pictureOpen ? (
              <div ref={picturePanelRef} className="max-h-[50vh] w-full max-w-sm overflow-y-auto rounded-lg border border-border bg-surface/95 p-3 text-sm text-fg">
                <p className="mb-2 text-xs text-muted">{panelHint("picture", inputMode)}</p>
                <label className="mb-3 flex items-center gap-2 rounded-lg border border-border px-2 py-2 text-sm">
                  <input
                    type="checkbox"
                    checked={prefs.captureFilters}
                    onChange={(event) => {
                      playCursor();
                      const captureFilters = event.target.checked;
                      persist({ ...prefsRef.current, captureFilters });
                      flash(captureFilters ? "Filters in captures" : "Clean captures");
                    }}
                  />
                  Include filters in screenshots and recordings
                </label>
                <div className="flex flex-col gap-2">
                  {GRADE_ROWS.map((row, index) => (
                    <div key={row.key} data-nav={`grade-${index}`} className={"flex items-center gap-2 rounded-md " + (pictureIndex === index ? "ring-2 ring-primary" : "")}>
                      <span className="w-24 shrink-0">{row.label}</span>
                      <input
                        type="range"
                        min={row.min}
                        max={row.max}
                        aria-label={row.label}
                        value={prefs.grade[row.key]}
                        onChange={(event) => {
                          const grade = { ...prefsRef.current.grade, [row.key]: Number(event.target.value) };
                          persist({ ...prefsRef.current, grade });
                        }}
                        className="min-w-0 flex-1 accent-primary"
                      />
                      <span className="w-8 text-right font-mono text-xs tabular-nums">{prefs.grade[row.key]}</span>
                      <button
                        type="button"
                        className="h-8 rounded-md border border-border px-2 text-xs"
                        onClick={() => persist({ ...prefsRef.current, grade: { ...prefsRef.current.grade, [row.key]: 0 } })}
                      >
                        Reset
                      </button>
                    </div>
                  ))}
                </div>
                <button
                  type="button"
                  className={
                    "mt-3 h-9 w-full rounded-lg border border-border " +
                    (pictureIndex === GRADE_ROWS.length ? "ring-2 ring-primary" : "")
                  }
                  data-nav="grade-reset"
                  onClick={() => persist({ ...prefsRef.current, grade: DEFAULT_GRADE })}
                >
                  Reset all
                </button>
                <p className="mt-3 text-xs text-muted">CRT</p>
                <div className="mt-2 grid grid-cols-4 gap-2">
                  {(["off", "scan", "slot", "shadow"] as const).map((crt) => (
                    <button
                      key={crt}
                      type="button"
                      className={"h-9 rounded-lg border border-border " + (prefs.crt === crt ? "bg-primary text-bg" : "")}
                      onClick={() => {
                        playCursor();
                        persist({ ...prefsRef.current, crt });
                        flash(crt === "off" ? "CRT off" : `CRT ${CRT_LABEL[crt]}`);
                      }}
                    >
                      {CRT_LABEL[crt]}
                    </button>
                  ))}
                </div>
                <p className="mt-3 text-xs text-muted">Overlay size. This does not resize the Vita picture.</p>
                <div className="mt-2 grid grid-cols-2 gap-2">
                  {(["16:9", "4:3"] as const).map((aspect) => (
                    <button
                      key={aspect}
                      type="button"
                      className={"h-9 rounded-lg border border-border " + (prefs.aspect === aspect ? "bg-primary text-bg" : "")}
                      onClick={() => {
                        playCursor();
                        persist({ ...prefsRef.current, aspect });
                        flash(aspect);
                      }}
                    >
                      {aspect}
                    </button>
                  ))}
                </div>
                <label className="mt-3 flex items-center gap-2 text-sm">
                  <input
                    type="checkbox"
                    checked={prefs.colorblind}
                    onChange={(event) => {
                      playCursor();
                      const colorblind = event.target.checked;
                      persist({ ...prefsRef.current, colorblind });
                      flash(colorblind ? "Color assist on" : "Color assist off");
                    }}
                  />
                  Color blindness assist
                </label>
                <p className="mt-3 text-xs text-muted">Color</p>
                <div className="mt-2 grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    className={"h-9 rounded-lg border border-border " + (prefs.range === "full" ? "bg-primary text-bg" : "")}
                    onClick={() => {
                      if (prefsRef.current.range === "full") return;
                      playCursor();
                      persist({ ...prefsRef.current, range: "full" });
                      flash("Limited");
                    }}
                  >
                    Limited
                  </button>
                  <button
                    type="button"
                    className={"h-9 rounded-lg border border-border " + (prefs.range === "limited" ? "bg-primary text-bg" : "")}
                    onClick={() => {
                      if (prefsRef.current.range === "limited") return;
                      playCursor();
                      persist({ ...prefsRef.current, range: "limited" });
                      flash("Full color");
                    }}
                  >
                    Full color
                  </button>
                </div>
                {displays.length > 0 ? (
                  <>
                    <p className="mt-3 text-xs text-muted">Fullscreen projector</p>
                    <div className="mt-2 flex flex-col gap-2">
                      {displays.map((display) => (
                        <button
                          key={display.id}
                          type="button"
                          className={
                            "h-9 rounded-lg border border-border px-2 text-left text-xs " +
                            (projectorId === display.id ? "bg-primary text-bg" : "")
                          }
                          onClick={() => {
                            playCursor();
                            setProjectorId(display.id);
                            void desktopBridge()?.openProjector?.(display.id);
                          }}
                        >
                          {display.label} ({display.width}×{display.height})
                          {display.primary ? " — Primary" : ""}
                        </button>
                      ))}
                      <button
                        type="button"
                        className="h-9 rounded-lg border border-border text-xs"
                        onClick={() => {
                          playPanelClose();
                          setProjectorId(null);
                          void desktopBridge()?.closeProjector?.();
                        }}
                      >
                        Close projector
                      </button>
                    </div>
                  </>
                ) : null}
              </div>
            ) : null}
            <button
              type="button"
              data-hud-dismiss
              aria-label="Hide the controls"
              className={(hud ? "pointer-events-auto " : "pointer-events-none ") + "mx-auto mb-1 flex h-6 w-10 items-center justify-center rounded-full border border-white/25 bg-black/70 text-white"}
              onClick={dismissHud}
            >
              <svg viewBox="0 0 16 16" className="size-3.5" aria-hidden>
                <path d="M3 6 L8 11 L13 6" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </button>
            <div className="flex w-full shrink-0 items-end gap-2 px-1 pb-1">
            <div className="flex min-w-0 flex-1 flex-nowrap items-end gap-2 overflow-x-auto py-1.5">
              <label className="sr-only" htmlFor="dock-device">
                USB video device
              </label>
              <select
                id="dock-device"
                data-nav="bar-device"
                className={
                  "h-11 max-w-full rounded-lg border border-border bg-surface px-3 text-sm text-fg" +
                  (onBar("device") ? BAR_RING : "")
                }
                value={selected}
                onMouseEnter={() => aimBar("device")}
                onFocus={() => aimBar("device")}
                onPointerDown={() => {
                  watchDeviceMenu(true);
                  playPanelOpen();
                }}
                onBlur={() => watchDeviceMenu(false)}
                onKeyDown={(event) => {
                  if (event.key === "Enter" || event.key === " " || (event.key === "ArrowDown" && event.altKey)) {
                    watchDeviceMenu(true);
                    playPanelOpen();
                  }
                }}
                onChange={(event) => {
                  watchDeviceMenu(false);
                  const id = event.target.value;
                  if (!id) return;
                  playUpscale();
                  persist({ ...prefsRef.current, deviceId: id, locked: true, seen: true });
                  runRef.current(true, id);
                }}
              >
                {cams.map((cam, index) => (
                  <option key={cam.deviceId || index} value={cam.deviceId}>
                    {cam.label || `Camera ${index + 1}`}
                  </option>
                ))}
              </select>
              <HudButton
                label="Capture: 960×544 at 30, or 864×488 at 60. 60 is a lower quality picture."
                pressed={prefs.capture !== "hd30"}
                nav="bar-capture"
                focused={onBar("capture")}
                onAim={() => aimBar("capture")}
                onClick={cycleCapture}
              >
                {prefs.capture === "sd60" ? "60 low" : "30"}
              </HudButton>
              <HudButton
                label={`Scaling: ${FIT_LABEL[prefs.fit]}`}
                nav="bar-fit"
                focused={onBar("fit")}
                onAim={() => aimBar("fit")}
                onClick={() => {
                  playCursor();
                  persist({ ...prefsRef.current, fit: nextFit(prefs.fit) });
                }}
              >
                {FIT_LABEL[prefs.fit]}
              </HudButton>
              <HudButton
                label={
                  prefs.upscale === "off"
                    ? "AI upscale, 720p"
                    : prefs.upscale === "720"
                      ? "AI upscale, 1080p"
                      : prefs.upscale === "1080"
                        ? "AI upscale, 1440p"
                        : "Turn AI upscale off"
                }
                pressed={prefs.upscale !== "off"}
                nav="bar-ai"
                focused={onBar("ai")}
                onAim={() => aimBar("ai")}
                onClick={() => {
                  playUpscale();
                  persist({ ...prefsRef.current, upscale: nextUpscale(prefs.upscale) });
                }}
              >
                {prefs.upscale === "off" ? "AI" : upscaleName(prefs.upscale)}
              </HudButton>
              <span ref={pictureButtonRef}>
              <HudButton
                label="Picture, CRT, and color assist"
                pressed={pictureOpen || prefs.crt !== "off" || prefs.colorblind}
                nav="bar-picture"
                focused={onBar("picture")}
                onAim={() => aimBar("picture")}
                onClick={togglePicturePanel}
              >
                Picture
              </HudButton>
              </span>
              <HudButton
                label={prefs.audioRoute === "aux" ? "Switch to USB audio" : "Switch to aux cable audio"}
                pressed={prefs.audioRoute === "aux"}
                nav="bar-audio"
                focused={onBar("audio")}
                onAim={() => aimBar("audio")}
                onClick={() => {
                  playAudioSwap();
                  const audioRoute = prefsRef.current.audioRoute === "aux" ? "usb" : "aux";
                  persist({ ...prefsRef.current, audioRoute });
                  attachRef.current();
                }}
              >
                {prefs.audioRoute === "aux" ? "AUX" : "USB"}
              </HudButton>
              {prefs.audioRoute === "aux" ? (
                <select
                  aria-label="Aux input"
                  title="Vita headphone jack into this input"
                  data-nav="bar-aux"
                  className={
                    "h-11 max-w-40 rounded-lg border border-border bg-surface px-3 text-sm text-fg" +
                    (onBar("aux") ? BAR_RING : "")
                  }
                  onMouseEnter={() => aimBar("aux")}
                  onFocus={() => aimBar("aux")}
                  value={
                    auxInputs(audioIns, streamRef.current?.getVideoTracks()[0]?.getSettings().groupId).some(
                      (device) => device.deviceId === prefs.auxId,
                    )
                      ? (prefs.auxId ?? "")
                      : ""
                  }
                  onChange={(event) => {
                    persist({ ...prefsRef.current, audioRoute: "aux", auxId: event.target.value || null });
                    attachRef.current();
                  }}
                >
                  <option value="">Aux input</option>
                  {auxInputs(audioIns, streamRef.current?.getVideoTracks()[0]?.getSettings().groupId).map(
                    (device) => (
                      <option key={device.deviceId} value={device.deviceId}>
                        {device.label || "Audio input"}
                      </option>
                    ),
                  )}
                </select>
              ) : null}
              <div
                onMouseEnter={(event) => {
                  if (volumeHide.current) window.clearTimeout(volumeHide.current);
                  const rect = event.currentTarget.getBoundingClientRect();
                  setVolumePos({ x: rect.left + rect.width / 2, y: rect.top });
                  setVolumeOpen(true);
                }}
                onMouseLeave={() => {
                  volumeHide.current = window.setTimeout(() => setVolumeOpen(false), 160);
                }}
              >
                <HudButton
                  label={prefs.muted ? "Unmute" : "Mute"}
                  pressed={prefs.muted}
                  nav="bar-mute"
                  focused={onBar("mute")}
                  onAim={() => aimBar("mute")}
                  onClick={toggleMute}
                >
                  {prefs.muted ? <VolumeX className="size-5" /> : <Volume2 className="size-5" />}
                </HudButton>
              </div>
              {volumeOpen && chrome ? (
                <div
                  className="fixed z-50 flex w-11 flex-col items-center pb-2"
                  style={{ left: volumePos.x, top: volumePos.y, transform: "translate(-50%, -100%)" }}
                  onMouseEnter={() => {
                    if (volumeHide.current) window.clearTimeout(volumeHide.current);
                    setVolumeOpen(true);
                  }}
                  onMouseLeave={() => {
                    volumeHide.current = window.setTimeout(() => setVolumeOpen(false), 160);
                  }}
                >
                  <div className="flex w-11 flex-col items-center gap-2 rounded-lg border border-border bg-surface/95 px-1 py-2 text-fg shadow-lg">
                    <span className="font-mono text-[10px] tabular-nums">{Math.round(prefs.volume * 100)}</span>
                    <input
                      type="range"
                      min={0}
                      max={100}
                      aria-label={prefs.audioRoute === "aux" ? "Aux volume" : "USB volume"}
                      value={Math.round(prefs.volume * 100)}
                      onChange={(event) => {
                        const volume = Number(event.target.value) / 100;
                        persist({ ...prefsRef.current, volume });
                        applyVolume(volume);
                      }}
                      className="accent-primary"
                      style={{ WebkitAppearance: "slider-vertical", appearance: "slider-vertical", width: 22, height: 112 }}
                    />
                  </div>
                </div>
              ) : null}
              <HudButton
                label="Save a still"
                nav="bar-shot"
                focused={onBar("shot")}
                onAim={() => aimBar("shot")}
                onClick={snapshot}
              >
                <ImageDown className="size-5" />
              </HudButton>
            </div>
              <div className="flex shrink-0 items-end gap-2 py-1.5">
                <div className="relative">
                  <button
                    type="button"
                    data-nav="bar-recres"
                    aria-label={`Recording resolution, ${recordSizeLabel(prefs.recordSize)}`}
                    title={prefs.recordSize === "match" ? "Recording follows the AI upscale. Click to change." : "Recording resolution. Click to change."}
                    onMouseEnter={() => aimBar("recres")}
                    onFocus={() => aimBar("recres")}
                    onClick={cycleRecordSize}
                    className={
                      "absolute bottom-full left-1/2 mb-1 inline-flex h-7 w-[5.5rem] -translate-x-1/2 items-center justify-center gap-0.5 rounded-md border border-white/70 bg-black/80 text-xs font-semibold text-white shadow-lg" +
                      (onBar("recres") ? BAR_RING : "")
                    }
                  >
                    {recordSizeLabel(prefs.recordSize)}
                    <ChevronUp className="size-3.5 shrink-0" />
                  </button>
                  <button
                    type="button"
                    data-nav="bar-record"
                    aria-label={recording ? "Stop and save the clip" : "Record"}
                    title={recording ? "Stop" : "Record"}
                    onMouseEnter={() => aimBar("record")}
                    onFocus={() => aimBar("record")}
                    onClick={toggleRecording}
                    className={
                      "inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-lg border border-border bg-black/50" +
                      (onBar("record") ? BAR_RING : "")
                    }
                  >
                    <span
                      className={
                        recording
                          ? "block size-5 bg-blue-500"
                          : "block size-7 rounded-full bg-red-600 shadow-[0_0_12px_rgba(220,38,38,0.9)]"
                      }
                    />
                  </button>
                </div>
                <HudButton
                  label={mode === "window" ? "Full-screen" : "Leave full-screen"}
                  pressed={mode !== "window"}
                  nav="bar-full"
                  focused={onBar("full")}
                  onAim={() => aimBar("full")}
                  onClick={() => chooseMode(mode === "window" ? "borderless" : "window")}
                >
                  Full-screen
                </HudButton>
                <HudButton
                  label="Disconnect the Vita picture"
                  danger
                  nav="bar-disconnect"
                  focused={onBar("disconnect")}
                  onAim={() => aimBar("disconnect")}
                  onClick={cutStream}
                >
                  Disconnect
                </HudButton>
              </div>
            </div>
            </div>
          </div>
          {held ? (
            <div className="absolute inset-0 z-30 bg-bg/95">
              <AsleepNotice />
            </div>
          ) : null}
          {menuOpen ? (
            <div className="absolute inset-0 z-40 flex items-center justify-center bg-black/35 p-4">
              <div
                className="w-full max-w-sm rounded-lg border border-border bg-surface/95 p-3 text-sm text-fg shadow-lg"
                style={{ WebkitAppRegion: "no-drag" } as CSSProperties}
              >
                <p className="font-semibold">Dock Menu</p>
                <div className="mt-2 flex max-h-[60vh] flex-col gap-1 overflow-y-auto">
                  {(
                    [
                      ["Capture", CAPTURE_LABEL[prefs.capture]],
                      ["Scaling", FIT_LABEL[prefs.fit]],
                      ["AI", upscaleName(prefs.upscale)],
                      ["Audio", prefs.audioRoute === "aux" ? "AUX" : "USB"],
                      ["Mix", prefs.mix ? "On" : "Off"],
                      ["Full-screen", mode === "window" ? "Off" : "On"],
                    ] as const
                  ).map(([label, value], index) => (
                    <button
                      key={label}
                      type="button"
                      className={
                        "flex h-10 shrink-0 items-center justify-between rounded-md px-3 text-left " +
                        (index === menuIndex ? "bg-primary text-bg" : "hover:bg-surface")
                      }
                      data-nav={`dock-${index}`}
                      onMouseEnter={() => {
                        menuIndexRef.current = index;
                        setMenuIndex(index);
                      }}
                      onClick={() => {
                        menuIndexRef.current = index;
                        setMenuIndex(index);
                        activateMenu();
                      }}
                    >
                      <span>{label}</span>
                      <span className="font-mono text-xs">{value}</span>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          ) : null}
        </div>
      ) : phase === "asleep" ? (
        <section className="absolute inset-0 overflow-hidden bg-bg">
          <AsleepNotice
            setup={
              <button
                type="button"
                className="h-11 rounded-lg border border-border bg-surface/80 px-4 text-sm text-fg ring-2 ring-primary"
                onClick={() => {
                  playEnterMenu();
                  holdGuide.current = true;
                  manualCut.current = false;
                  setHeld(false);
                  setBusy(false);
                  setPhase("guide");
                }}
              >
                Setup
              </button>
            }
          />
        </section>
      ) : phase === "wait" ? (
        <section className="absolute inset-0 overflow-hidden">
          {prefs.theme !== "default" ? <WaveField theme={prefs.theme} /> : null}
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-4 overflow-y-auto px-6 text-center">
            <img src={usbCable} alt="" className="h-20 w-auto drop-shadow-[0_2px_6px_rgba(0,0,0,0.75)]" />
            <h1
              className="flex items-center gap-3 rounded-lg bg-black/45 px-4 py-1 text-2xl font-semibold tracking-tight text-white"
              style={{ textShadow: TITLE_SHADOW }}
            >
              <BrandMark theme={prefs.theme} size="wait" onPress={tapVita} />
              <img
                src={vitaWordmark}
                alt="Vita Dock"
                className="h-[15px] w-[110px] object-contain"
                style={{ filter: wordmarkInk(prefs.theme) }}
              />
            </h1>
            <p
              className={"font-mono text-sm " + (prefs.theme === "ps1" || prefs.theme === "ps2" || prefs.theme === "psp" ? "text-white" : "text-muted")}
              style={
                prefs.theme === "ps1" || prefs.theme === "ps2"
                  ? { textShadow: LETTER_OUTLINE }
                  : prefs.theme === "psp"
                    ? { textShadow: "-1px -1px 0 #000, 1px -1px 0 #000, -1px 1px 0 #000, 1px 1px 0 #000" }
                    : undefined
              }
              aria-live="polite"
            >
              {status}
            </p>
            <p
              className={"max-w-sm text-sm " + (prefs.theme === "ps1" || prefs.theme === "ps2" || prefs.theme === "psp" ? "text-white" : "text-muted")}
              style={
                prefs.theme === "ps1" || prefs.theme === "ps2"
                  ? { textShadow: LETTER_OUTLINE }
                  : prefs.theme === "psp"
                    ? { textShadow: "-1px -1px 0 #000, 1px -1px 0 #000, -1px 1px 0 #000, 1px 1px 0 #000" }
                    : undefined
              }
            >
              Leave this open. The picture takes over when the Vita sends video.
            </p>
            <div className="flex flex-wrap items-center justify-center gap-2">
              <button
                type="button"
                className={"h-11 rounded-lg border border-border bg-surface/80 px-4 text-sm text-fg" + (waitIndex === 0 ? " ring-2 ring-primary" : "")}
                data-nav="wait-0"
                onClick={() => {
                  persist({ ...prefsRef.current, seen: false });
                  setPhase("guide");
                }}
              >
                Setup
              </button>
              <ThemeButton
                theme={prefs.theme}
                nav="wait-1"
                focused={waitIndex === 1}
                onClick={() => {
                  playTheme();
                  persist({ ...prefsRef.current, theme: nextTheme(prefs.theme) });
                }}
              />
              <button
                type="button"
                aria-pressed={!prefs.chime}
                onClick={() => toggleSystemSounds()}
                className={"inline-flex h-11 items-center justify-center gap-2 rounded-lg border border-border bg-surface/80 px-4 text-sm text-fg" + (waitIndex === 2 ? " ring-2 ring-primary" : "")}
                data-nav="wait-2"
              >
                {prefs.chime ? <Volume2 className="size-4" /> : <VolumeX className="size-4" />}
                {prefs.chime ? "Mute System Sounds" : "Unmute System Sounds"}
              </button>
            </div>
          </div>
        </section>
      ) : (
        <Guide
          status={status}
          denied={denied}
          href={href}
          busy={busy}
          cams={cams}
          deviceId={prefs.deviceId}
          theme={prefs.theme}
          chime={prefs.chime}
          focus={guideIndex}
          legend={inputMode}
          sonic={sonicOn}
          onSecret={unlockSonic}
          onVita={tapVita}
          displays={displays}
          bootDisplay={bootDisplay}
          onBootDisplay={chooseBootDisplay}
          onTheme={() => {
            playTheme();
            persist({ ...prefsRef.current, theme: nextTheme(prefsRef.current.theme) });
          }}
          onChime={toggleSystemSounds}
          onStart={() => {
            playStartStream();
            runRef.current(true);
          }}
          onPick={(id) => {
            persist({ ...prefsRef.current, deviceId: id, locked: true, seen: true });
            runRef.current(true, id);
          }}
          onForget={() => persist({ ...prefsRef.current, deviceId: null, locked: false })}
          onDeviceMenu={watchDeviceMenu}
          updateNote={updateNote}
          onOpenRecordings={() => void openMediaFolder("recordings")}
          onOpenShots={() => void openMediaFolder("screenshots")}
          onChangeRecordings={() => void pickMediaFolder("recordings")}
          onChangeShots={() => void pickMediaFolder("screenshots")}
          trayOn={trayOn}
          onTray={chooseTray}
          onQuit={() => void desktopBridge()?.quit?.()}
          dock={Boolean(desktopBridge())}
        />
      )}
      {trayAsk && !booting ? (
        <div className="absolute inset-0 z-[80] flex items-center justify-center bg-black/60 p-4">
          <div className="w-full max-w-sm rounded-lg border border-border bg-surface p-4 text-fg shadow-lg">
            <div className="flex items-center gap-3">
              <img src={vitaLogo} alt="" className="h-10 w-16 shrink-0 object-contain" />
              <p className="text-lg font-semibold">Start in the tray?</p>
            </div>
            <p className="mt-2 text-sm text-muted">
              {onLinux()
                ? "Vita Dock can start when you sign in and wait in the tray. Closing the window keeps it running, and plugging in a Vita opens the stream."
                : "Vita Dock can start with Windows and wait in the tray. Closing the window keeps it running, and plugging in a Vita opens the stream."}
            </p>
            <label className="mt-4 flex flex-col gap-2 text-sm">
              <span className="inline-flex items-center gap-2 text-muted">
                <img src={vitaLogo} alt="" className="h-4 w-7 object-contain" />
                Vita camera
              </span>
              <select
                className="h-11 rounded-lg border border-border bg-bg px-3 text-fg"
                value={cams.some((cam) => cam.deviceId === prefs.deviceId) ? (prefs.deviceId ?? "") : ""}
                onPointerDown={() => {
                  watchDeviceMenu(true);
                  playPanelOpen();
                }}
                onBlur={() => watchDeviceMenu(false)}
                onKeyDown={(event) => {
                  if (event.key === "Enter" || event.key === " " || (event.key === "ArrowDown" && event.altKey)) {
                    watchDeviceMenu(true);
                    playPanelOpen();
                  }
                }}
                onChange={(event) => {
                  watchDeviceMenu(false);
                  const id = event.target.value;
                  if (!id) return;
                  playUpscale();
                  persist({ ...prefsRef.current, deviceId: id, locked: true, seen: true });
                }}
              >
                <option value="">{cams.length ? "Choose your Vita" : "Looking for cameras…"}</option>
                {cams.map((cam, index) => (
                  <option key={cam.deviceId || index} value={cam.deviceId}>
                    {cam.label || `Camera ${index + 1}`}
                  </option>
                ))}
              </select>
            </label>
            <div className="mt-4 flex gap-2">
              <button
                type="button"
                className="h-11 flex-1 rounded-lg bg-primary text-sm font-semibold text-bg"
                onClick={() => chooseTray(true)}
              >
                Turn it on
              </button>
              <button
                type="button"
                className="h-11 flex-1 rounded-lg border border-border text-sm"
                onClick={() => chooseTray(false)}
              >
                Not now
              </button>
            </div>
          </div>
        </div>
      ) : null}
      {phase === "live" && recording && !uiOn ? (
        <div
          className="pointer-events-none fixed left-3 top-3 z-[80] flex items-center gap-2 text-white"
          style={{ textShadow: INFO_SHADOW }}
        >
          <span className="block size-7 rounded-full bg-red-600 shadow-[0_0_12px_rgba(220,38,38,0.9)]" />
          <span className="font-mono text-sm tabular-nums">{clock(recSeconds)}</span>
        </div>
      ) : null}
      <div
        className={
          (inputMode === "mouse" || (phase === "live" && !chrome) ? "opacity-0" : "opacity-100") +
          " transition-opacity duration-500"
        }
      >
        <ControlLegend mode={promptMode} family={padKind} page={phase === "live" ? "stream" : "setup"} />
      </div>
    </main>
  );
}

function ThemeButton({ theme, onClick, focused = false, nav }: { theme: Theme; onClick: () => void; focused?: boolean; nav?: string }) {
  return (
    <button
      type="button"
      data-nav={nav}
      aria-pressed={theme !== "default"}
      onClick={onClick}
      className={"h-11 rounded-lg border border-border bg-surface/80 px-4 text-sm text-fg" + (focused ? " ring-2 ring-primary" : "")}
    >
      {THEME_LABEL[theme]}
    </button>
  );
}

const VITA_FIELD =
  "radial-gradient(ellipse 70% 48% at 50% 38%, rgba(28, 78, 150, 0.55), rgba(8, 14, 26, 0) 68%), linear-gradient(180deg, #05070d 0%, #0b1730 46%, #070b14 100%)";

function BootScreen() {
  return (
    <div className="absolute inset-0 z-50">
      <div className="absolute inset-0" aria-hidden style={{ background: VITA_FIELD }} />
      <div className="relative flex h-full items-center justify-center pb-10">
        <PadLoader />
      </div>
    </div>
  );
}

function DockingScreen({ live }: { live: boolean }) {
  const [opened, setOpened] = useState(false);
  useEffect(() => {
    const timer = window.setTimeout(() => setOpened(true), 700);
    return () => window.clearTimeout(timer);
  }, []);
  const label = !opened ? "USB connected" : live ? "Waiting for the picture" : "Opening the stream";
  return (
    <div className="absolute inset-0 z-[80]">
      <div className="absolute inset-0" aria-hidden style={{ background: VITA_FIELD }} />
      <div className="relative flex h-full flex-col items-center justify-center gap-6 pb-10">
        <img src={vitaWordmark} alt="Vita Dock" className="h-6 w-auto" />
        <p className="font-mono text-xs tracking-widest text-white/80">{label}</p>
        <PadLoader className="text-white" />
      </div>
    </div>
  );
}

function AsleepNotice({ setup }: { setup?: ReactNode }) {
  return (
    <div className="absolute inset-0 flex flex-col">
      <div
        className="absolute inset-0"
        aria-hidden
        style={{ background: VITA_FIELD }}
      />
      <div className="relative flex flex-1 flex-col items-center justify-center gap-4 px-6 text-center">
        <img src={vitaInterrupted} alt="" className="h-24 w-auto drop-shadow-[0_2px_8px_rgba(0,0,0,0.8)]" />
        <h1
          className="rounded-lg bg-black/45 px-4 py-1 text-2xl font-semibold tracking-tight text-white"
          style={{ textShadow: TITLE_SHADOW }}
        >
          Stream Interrupted
        </h1>
        <div className="mt-6 flex flex-col items-center gap-3">
          <p className="font-mono text-sm text-muted">The stream was interrupted.</p>
          <p className="max-w-sm text-sm text-muted">
            The picture returns when the Vita sends video again. If the cable came out, plug it back in.
          </p>
        </div>
      </div>
      <div className="relative flex flex-col items-center gap-8 pb-8">
        {setup}
        <PadLoader />
      </div>
    </div>
  );
}

function PadLoader({ className = "" }: { className?: string }) {
  return (
    <div className={"flex items-end gap-[0.7em] text-sm " + className} role="status" aria-label="Waiting">
      <span className="pad-loader-mark" style={{ animationDelay: "0s" }}>
        <svg viewBox="0 0 16 16" className="size-[1em]" aria-hidden>
          <path d="M3.2 3.2 L12.8 12.8 M12.8 3.2 L3.2 12.8" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" />
        </svg>
      </span>
      <span className="pad-loader-mark" style={{ animationDelay: "0.15s" }}>
        <svg viewBox="0 0 16 16" className="size-[1em]" aria-hidden>
          <path d="M8 2.4 L14 13.2 H2 Z" fill="currentColor" />
        </svg>
      </span>
      <span className="pad-loader-mark" style={{ animationDelay: "0.3s" }}>
        <svg viewBox="0 0 16 16" className="size-[1em]" aria-hidden>
          <circle cx="8" cy="8" r="5.2" fill="currentColor" />
        </svg>
      </span>
      <span className="pad-loader-mark" style={{ animationDelay: "0.45s" }}>
        <svg viewBox="0 0 16 16" className="size-[1em]" aria-hidden>
          <rect x="2.6" y="2.6" width="10.8" height="10.8" rx="1.2" fill="currentColor" />
        </svg>
      </span>
    </div>
  );
}

function HudButton({
  label,
  onClick,
  children,
  pressed = false,
  danger = false,
  focused = false,
  nav,
  onAim,
}: {
  label: string;
  onClick: () => void;
  children: ReactNode;
  pressed?: boolean;
  danger?: boolean;
  focused?: boolean;
  nav?: string;
  onAim?: () => void;
}) {
  return (
    <button
      type="button"
      data-nav={nav}
      aria-label={label}
      aria-pressed={pressed}
      title={label}
      onClick={onClick}
      onMouseEnter={onAim}
      onFocus={onAim}
      className={
        "inline-flex h-11 min-w-11 items-center justify-center gap-2 rounded-lg border px-3 text-sm " +
        (danger
          ? "border-red-700 bg-red-600 text-white"
          : pressed
            ? "border-primary bg-primary text-bg"
            : "border-border bg-surface text-fg") +
        (focused ? BAR_RING : "")
      }
    >
      {children}
    </button>
  );
}

function Guide({
  status,
  denied,
  href,
  busy,
  cams,
  deviceId,
  theme,
  chime,
  focus,
  legend,
  sonic,
  onSecret,
  onVita,
  displays,
  bootDisplay,
  onBootDisplay,
  onTheme,
  onChime,
  onStart,
  onPick,
  onForget,
  onDeviceMenu,
  updateNote,
  onOpenRecordings,
  onOpenShots,
  onChangeRecordings,
  onChangeShots,
  trayOn,
  onTray,
  onQuit,
  dock,
}: {
  status: string;
  denied: "" | "blocked" | "policy";
  href: string;
  busy: boolean;
  cams: MediaDeviceInfo[];
  deviceId: string | null;
  theme: Theme;
  chime: boolean;
  focus: number;
  legend: "keys" | "pad" | "mouse";
  sonic: boolean;
  onSecret: () => void;
  onVita: () => void;
  displays: DockDisplay[];
  bootDisplay: number | null;
  onBootDisplay: (id: number | null) => void;
  onTheme: () => void;
  onChime: () => void;
  onStart: () => void;
  onPick: (id: string) => void;
  onForget: () => void;
  onDeviceMenu: (open: boolean) => void;
  updateNote: string;
  onOpenRecordings: () => void;
  onOpenShots: () => void;
  onChangeRecordings: () => void;
  onChangeShots: () => void;
  trayOn: boolean;
  onTray: (enabled: boolean) => void;
  onQuit: () => void;
  dock: boolean;
}) {
  const selected = deviceId && cams.some((c) => c.deviceId === deviceId) ? deviceId : "";
  const entries = guideEntries(cams.length, Boolean(deviceId), dock && displays.length > 0);
  const current = entries[Math.min(focus, entries.length - 1)];
  const mark = (id: string) => (current === id ? " ring-2 ring-primary" : "");
  const copyShadow =
    theme === "ps1" || theme === "ps2"
      ? LETTER_OUTLINE
      : theme === "vita" || theme === "psp" || theme === "sonic" || theme === "static"
        ? "-1px -1px 0 #000, 1px -1px 0 #000, -1px 1px 0 #000, 1px 1px 0 #000"
        : undefined;
  const copyClass =
    theme === "ps1" || theme === "ps2" || theme === "vita" || theme === "psp" || theme === "sonic" || theme === "static"
      ? "text-white"
      : "text-muted";
  return (
    <div className="absolute inset-0 overflow-hidden">
      {theme !== "default" ? <WaveField theme={theme} /> : null}
      <div className="absolute inset-0 overflow-y-auto">
      <div className="mx-auto flex w-full max-w-xl flex-col gap-6 px-4 pb-24 pt-8">
      <header className="flex flex-col gap-2">
        <p className="font-mono text-xs tracking-widest text-primary">USB VIDEO</p>
        <p className={"font-mono text-xs " + copyClass} style={copyShadow ? { textShadow: copyShadow } : undefined}>
          Version 3.0.0
          {updateNote ? (
            <span className={updateNote === "Update available" ? "ml-2 text-primary" : "ml-2"}>· {updateNote}</span>
          ) : null}
          <button
            type="button"
            className="ml-2 underline"
            onClick={() => openGithub("https://github.com/BulbaTrainerYT/vita-dock-app/releases")}
          >
            Check for updates
          </button>
        </p>
        <h1
          className="flex w-fit items-center gap-3 rounded-lg bg-black/45 px-4 py-1 text-4xl font-semibold tracking-tight text-white"
          style={{ textShadow: TITLE_SHADOW }}
        >
          <BrandMark theme={theme} size="setup" onPress={onVita} />
          <img
            src={vitaWordmark}
            alt="Vita Dock"
            className="h-[23px] w-[164px] object-contain"
            style={{ filter: wordmarkInk(theme) }}
          />
        </h1>
        <p className={copyClass} style={copyShadow ? { textShadow: copyShadow } : undefined}>
          Boots into your PS Vita the moment the USB picture is there, and resumes if the cable
          drops.
        </p>
        <ThemeButton theme={theme} nav="theme" focused={current === "theme"} onClick={onTheme} />
      </header>

      <div className="@container flex aspect-video w-full flex-col items-center justify-center gap-[3cqw] rounded-lg border border-border bg-surface">
        <img src={usbCable} alt="" className="h-[14cqw] w-auto" />
        <p className="font-mono text-[2.6cqw] leading-none text-muted">WAITING FOR VITA...</p>
        <PadLoader className="text-[2.8cqw]" />
      </div>

      <p className={"font-mono text-sm " + copyClass} aria-live="polite" style={copyShadow ? { textShadow: copyShadow } : undefined}>
        {status}
      </p>

      <div className="flex flex-col gap-3">
        <button
          type="button"
          disabled={busy}
          onClick={onStart}
          data-nav="start"
          className={"inline-flex h-12 items-center justify-center gap-2 rounded-lg bg-primary px-4 text-base font-semibold text-bg disabled:opacity-60" + mark("start")}
        >
          <Power className="size-5" />
          {busy ? "Opening…" : "Start Stream"}
        </button>
        <button
          type="button"
          aria-pressed={!chime}
          onClick={onChime}
          data-nav="sounds"
          className={"inline-flex h-11 items-center justify-center gap-2 rounded-lg border border-border bg-surface/80 px-4 text-sm text-fg" + mark("sounds")}
        >
          {chime ? <Volume2 className="size-4" /> : <VolumeX className="size-4" />}
          {chime ? "Mute System Sounds" : "Unmute System Sounds"}
        </button>
        <button
          type="button"
          data-nav="issues"
          className={"inline-flex h-11 items-center justify-center gap-2 rounded-lg border border-border bg-surface/80 px-4 text-sm text-fg" + mark("issues")}
          onClick={() => {
            playSelect();
            openGithub("https://github.com/BulbaTrainerYT/vita-dock-app/issues/new");
          }}
        >
          <Flag className="size-4" />
          Report Issues
        </button>
        <div className="flex flex-col items-center gap-1">
          <button
            type="button"
            onClick={onOpenRecordings}
            data-nav="recordings"
            className={"inline-flex h-11 w-full items-center justify-center gap-2 rounded-lg border border-border bg-surface/80 px-4 text-sm text-fg" + mark("recordings")}
          >
            <img src={recordFolder} alt="" className="size-6 shrink-0" />
            Screen Recordings
          </button>
          <button
            type="button"
            onClick={onChangeRecordings}
            data-nav="change-recordings"
            className={"text-xs underline " + copyClass + mark("change-recordings")}
            style={copyShadow ? { textShadow: copyShadow } : undefined}
          >
            Change
          </button>
        </div>
        <div className="flex flex-col items-center gap-1">
          <button
            type="button"
            onClick={onOpenShots}
            data-nav="shots"
            className={"inline-flex h-11 w-full items-center justify-center gap-2 rounded-lg border border-border bg-surface/80 px-4 text-sm text-fg" + mark("shots")}
          >
            <img src={screenshotCamera} alt="" className="size-6 shrink-0" />
            Screenshots
          </button>
          <button
            type="button"
            onClick={onChangeShots}
            data-nav="change-shots"
            className={"text-xs underline " + copyClass + mark("change-shots")}
            style={copyShadow ? { textShadow: copyShadow } : undefined}
          >
            Change
          </button>
        </div>
        {denied === "policy" && href ? (
          <a
            className="inline-flex h-12 items-center justify-center rounded-lg border border-border px-4 text-sm text-fg"
            href={href}
            target="_blank"
            rel="noreferrer"
          >
            Open in a window
          </a>
        ) : null}
        {cams.length > 0 ? (
          <label data-nav="device" className={"flex flex-col gap-2 rounded-lg text-sm " + copyClass + mark("device")}>
            USB device
            <select
              className="h-11 rounded-lg border border-border bg-surface px-3 text-fg"
              value={selected}
              onPointerDown={() => {
                onDeviceMenu(true);
                playPanelOpen();
              }}
              onBlur={() => onDeviceMenu(false)}
              onKeyDown={(event) => {
                if (event.key === "Enter" || event.key === " " || (event.key === "ArrowDown" && event.altKey)) {
                  onDeviceMenu(true);
                  playPanelOpen();
                }
              }}
              onChange={(event) => {
                onDeviceMenu(false);
                if (!event.target.value) return;
                playUpscale();
                onPick(event.target.value);
              }}
            >
              <option value="">Select a camera</option>
              {cams.map((cam, index) => (
                <option key={cam.deviceId || index} value={cam.deviceId}>
                  {cam.label || `Camera ${index + 1}`}
                </option>
              ))}
            </select>
          </label>
        ) : null}
        {deviceId ? (
          <button type="button" data-nav="forget" className={"h-11 rounded-lg text-sm " + copyClass + mark("forget")} onClick={onForget}>
            Forget saved device
          </button>
        ) : null}
      </div>

      <ol
        className={"flex flex-col gap-3 text-sm " + copyClass}
        style={copyShadow ? { textShadow: copyShadow } : undefined}
      >
        <Step n="1">
          Install VitaUSBStream with VitaShell. That adds udcd_uvc under *KERNEL and the USB
          Stream Control app. Reboot, turn streaming on in USB Stream Control, and leave the
          handheld on.
        </Step>
        <Step n="2">
          Plug in a data USB cable. The Vita shows up as a camera, usually named PSVita.
        </Step>
        <Step n="3">
          Allow the camera prompt the first time. After that, the stream opens as soon as
          the Vita cable is plugged in.
        </Step>
      </ol>
      <p
        className={"text-sm " + copyClass}
        style={copyShadow ? { textShadow: copyShadow } : undefined}
      >Video stays on this machine. Nothing is uploaded.</p>
      {dock ? (
        <div className="flex flex-col gap-3">
          <label className={"flex items-center gap-3 text-sm " + copyClass} style={copyShadow ? { textShadow: copyShadow } : undefined}>
            <input
              type="checkbox"
              className="size-4 accent-primary"
              checked={trayOn}
              onChange={(event) => onTray(event.target.checked)}
            />
            {onLinux()
              ? "Start when you sign in and open when a Vita is plugged in"
              : "Start with Windows and open when a Vita is plugged in"}
          </label>
          {displays.length > 0 ? (
            <label data-nav="display" className={"flex flex-col gap-2 text-sm " + copyClass + mark("display")} style={copyShadow ? { textShadow: copyShadow } : undefined}>
              <span className="inline-flex items-center gap-2">
                <Monitor className="size-4 shrink-0" aria-hidden />
                Open on this display
              </span>
              <select
                className="h-11 rounded-lg border border-border bg-surface px-3 text-fg"
                value={displays.some((display) => display.id === bootDisplay) ? String(bootDisplay) : ""}
                onPointerDown={() => playPanelOpen()}
                onKeyDown={(event) => {
                  if (event.key === "Enter" || event.key === " " || (event.key === "ArrowDown" && event.altKey)) playPanelOpen();
                }}
                onChange={(event) => {
                  playPanelOpen();
                  onBootDisplay(event.target.value ? Number(event.target.value) : null);
                }}
              >
                <option value="">Primary display</option>
                {displays.map((display) => (
                  <option key={display.id} value={display.id}>
                    {display.label} ({display.width}×{display.height}){display.primary ? " — Primary" : ""}
                  </option>
                ))}
              </select>
            </label>
          ) : null}
        </div>
      ) : null}
      {sonic ? null : (
        <div className="flex justify-center pt-16">
          <button
            type="button"
            aria-label="Golden ring"
            className="h-5 w-8 rounded-full border-[3px] border-[#ffd23a] bg-[#ffe56a]/40 shadow-[0_0_10px_#ffd23a]"
            onClick={onSecret}
          />
        </div>
      )}
      {dock ? (
        <button
          type="button"
          onClick={onQuit}
          className="h-11 rounded-lg border border-border bg-surface/80 px-4 text-sm text-fg"
        >
          Close Vita Dock
        </button>
      ) : null}
      </div>
      </div>
    </div>
  );
}

function Step({ n, children }: { n: string; children: ReactNode }) {
  return (
    <li className="flex gap-3">
      <span className="flex size-7 shrink-0 items-center justify-center rounded-full bg-surface font-mono text-xs text-primary">
        {n}
      </span>
      <span>{children}</span>
    </li>
  );
}
