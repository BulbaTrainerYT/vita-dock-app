# Vita Dock

Vita Dock shows a PS Vita on a Windows PC over a USB cable. Plug the Vita in and the picture opens on its own. Unplug it and the app waits, then picks the stream back up when the cable returns.

The picture stays on your computer. Nothing is uploaded.

This is an unofficial viewer. It is not affiliated with Sony.

## What you need

On the PC:

- Windows 10 or 11
- A USB port that can carry data. Charge-only cables and charge-only ports will not show a picture.
- The Windows build on the [Releases page](https://github.com/BulbaTrainerYT/vita-dock-app/releases): unzip `VitaDock-windows.zip` and run `VitaDock-win32-x64\VitaDock.exe`

On the Vita:

- [VitaUSBStream](https://github.com/BMK-Studio/VitaUSBStream), which includes the kernel plugin and the USB Stream Control app (VUS Control). A stock Vita cannot become a USB camera.
- The handheld left on, with streaming turned on in USB Stream Control. Sleep, power-off, or leaving that stream off stops the picture.

## Install it on the Vita

1. Download the latest VitaUSBStream VPK from the [VitaUSBStream releases](https://github.com/BMK-Studio/VitaUSBStream/releases).
2. Copy the VPK to the Vita and install it with VitaShell. That install adds the kernel plugin and the USB Stream Control app.
3. Remove any older `udcd_uvc` line from `config.txt` so two USB video plugins are not loaded at once.
4. If the plugin is not already listed, add it under `*KERNEL` in `ur0:tai/config.txt` (or `ux0:tai/config.txt` if that is the file your other kernel plugins use):

```txt
*KERNEL
ur0:tai/udcd_uvc.skprx
```

5. Reboot the Vita.

The plugin can stay loaded. It does not take over USB until you start the stream.

## Start the stream

1. Plug the Vita into the PC with a data USB cable.
2. On the Vita, open USB Stream Control (VUS Control).
3. Turn streaming on with the button in that app. Leave the Vita on that screen or return to a game only if the stream stays running.
4. On the PC, start `VitaDock.exe`. The first time, stay on the setup page and press **Start Stream** when the Vita is plugged in. Allow the camera if Windows asks. Vita Dock remembers that device after this.
5. If more than one camera is connected, choose the Vita in the device list. A built-in webcam is ignored once the Vita is saved.

The PC should see a camera, usually named PSVita. The stream is the Vita's own picture, 960×544.

The next launch opens that device by itself, including after you unplug and plug the cable back in, as long as USB Stream Control still has the stream on. A short connect chime plays when the picture comes up. Use **Forget saved device** on the waiting screen if you need to pick a different camera.

## Controls

Move the mouse to show the buttons. They fade after a few seconds. The resolution readout in the corner hides the same way.

| Button | What it does |
| --- | --- |
| Full-screen | Exclusive full-screen. Press F or Esc to leave. |
| Fit | Cycles Fit, Fill, and Integer. None of these stretch the picture. Fit letterboxes, Fill crops the edges, and Integer keeps whole pixels. |
| AI | Sharpens the picture in a 1080p-style pass. The frame stays the Vita's own shape. Turn it off to see the raw camera. |
| USB / AUX | Picks the audio source. See below. |
| Volume | Output level for the selected source. |
| Mute | Silences the Vita. The slider stays where you left it. |
| Snapshot | Saves the current frame. |
| Rec | Records the Vita picture and the audio you are hearing. Press again, or press R, to stop and save. |

Waiting-screen themes are PS4 (default), PS3, PS5, PS2, PS1, and a plain dark theme. The choice is remembered. The theme button is not shown once the picture is live.

## Audio

USB and AUX are separate. Only the one you pick is played.

**USB.** Uses the microphone that belongs to the same Vita device, with Windows noise processing turned off. USB Stream Control has to be streaming for that device to appear. If the status says there is no USB audio, use AUX.

**AUX.** Plug a 3.5 mm cable from the Vita headphone jack into the PC line-in or headset jack. Choose AUX, then pick that input in the device list. This skips the USB audio path, so it is the lower-delay option on a handheld PC.

The connect chime is not affected by the volume slider. **Mute Connection Chime** under **Start Stream** turns that sound off. The choice is remembered.

## Recording

**Rec** saves the Vita's picture and whichever audio source is playing (USB or AUX), at the current volume. The on-screen buttons are not in the file. Press **Rec** again, or press R, to stop. The Windows app writes the clip to the Videos folder, in a folder named Vita Dock. The corner readout shows `REC` and the length while it is recording, then `Saved`.

## Updates

The setup page shows the version under **USB VIDEO**. **GitHub** at the bottom of that page opens this repository. Download a newer zip from the [Releases page](https://github.com/BulbaTrainerYT/vita-dock-app/releases). Vita Dock does not download or replace itself. What changed is in [CHANGELOG.md](CHANGELOG.md).

## If the picture does not appear

- The cable has to carry data. Try another cable and another USB port.
- The Vita has to be on, the plugin has to be under `*KERNEL`, and streaming has to be turned on in USB Stream Control.
- Another program may be holding the camera. Close it and start Vita Dock again.
- Pick the PSVita camera yourself if the list shows several devices.
- A black frame with the plugin loaded usually means the Vita is asleep or the screen is off.
