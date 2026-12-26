# Vita Dock

Vita Dock shows a PS Vita on a Windows PC or a Linux computer over a USB cable. Plug the Vita in and the picture opens on its own. Unplug it and the app waits, then picks the stream back up when the cable returns.

The picture stays on your computer. Nothing is uploaded.

This is an unofficial viewer. It is not affiliated with Sony.

The setup page waits here until the Vita picture is ready.

![Vita Dock setup screen, waiting for a Vita](screenshots/setup-waiting.png)

## What you need

On the computer:

- Windows 10 or 11, or 64-bit Linux
- A USB port that can carry data. Charge-only cables and charge-only ports will not show a picture.
- A build from the [Releases page](https://github.com/BulbaTrainerYT/vita-dock-app/releases)

Windows: unzip `VitaDock-windows.zip` and run `VitaDock-win32-x64\VitaDock.exe`.

Linux: unzip `VitaDock-linux-x64.zip`, read `SETUP.txt`, then run `./VitaDock`.

On the Vita:

- [VitaUSBStream](https://github.com/BMK-Studio/VitaUSBStream), which includes the `udcd_uvc` kernel plugin and the USB Stream Control app (VUS Control). A stock Vita cannot become a USB camera.
- The handheld left on, with streaming turned on in USB Stream Control. Sleep, power-off, or leaving that stream off stops the picture.

## Install it on the Vita

1. Download the latest VitaUSBStream VPK from the [VitaUSBStream releases](https://github.com/BMK-Studio/VitaUSBStream/releases).
2. Copy the VPK to the Vita and install it with VitaShell. That install adds `udcd_uvc.skprx` and the USB Stream Control app.
3. Remove any older `udcd_uvc` line from `config.txt` so two USB video plugins are not loaded at once.
4. If the plugin is not already listed, add it under `*KERNEL` in `ur0:tai/config.txt` (or `ux0:tai/config.txt` if that is the file your other kernel plugins use):

```txt
*KERNEL
ur0:tai/udcd_uvc.skprx
```

5. Reboot the Vita.
6. Open USB Stream Control and turn streaming on before you expect a picture.

## Start the stream

1. Plug the Vita into the computer with a data USB cable.
2. On the Vita, open USB Stream Control and turn streaming on. Leave the Vita on that screen, or return to a game only if the stream stays running.
3. Start Vita Dock. The first time, stay on the setup page and press **Start Stream** when the Vita is plugged in. Allow the camera if the computer asks. Vita Dock remembers that device after this.
4. If more than one camera is connected, choose the Vita in the device list. A built-in webcam is ignored once the Vita is saved.

The rest of that page is where you start the stream, mute the app's own sounds, report an issue, and open the folders for recordings and screenshots. **Last Session** shows how long the last live picture stayed up. That clock only counts while the Vita picture is on screen. **Theme Animations**, under the display picker, turns the waiting-screen motion on or off.

![Setup page with Start Stream, folders, and the Vita camera](screenshots/setup-controls.png)

The computer should see a camera, usually named PSVita. The stream is the Vita's own picture, 960×544 at 30, or a smaller picture at 60. The picture is drawn straight from the camera, one frame at a time, instead of waiting on a video player. That is the lower-delay path. If the computer cannot do it, the picture falls back to the video player.

After the first successful start, plugging the cable in opens the stream by itself, including when the window is hidden in the tray. A short connect sound plays when the picture comes up. Use **Forget saved device** on the waiting screen if you need to pick a different camera.

## Tray

Minimize sends the window to the tray. That button is on the setup page, next to the X, and on the stream. The tray icon is the Vita. Plugging in a Vita brings the stream back, after a short loading screen. The X asks **Close Vita Dock?** and quits if you say yes. **Close Vita Dock**, at the bottom of the setup page, quits too. Vita Dock does not start with Windows, and it does not start when you sign in on Linux.

![Vita Dock in the Windows hidden icons tray](screenshots/windows-tray.png)

## Controls

Move the mouse to show the buttons. They fade after a few seconds. The readout in the corner hides the same way.

A keyboard or a controller can run the setup page and the stream. The arrows or the D-pad move a highlight. Enter or A uses the highlighted control. Space starts the stream from setup. On the stream, Tab or the controller menu button opens the **Dock Menu**.

The prompts match the keyboard or the controller, whichever you used last. A mouse click fades them.

| Key | What it does |
| --- | --- |
| Arrows | Move the highlight |
| Enter | Use the highlighted control |
| Space | Start the stream from setup |
| M | Mute |
| S | Snapshot |
| R | Record |
| F | Full-screen |
| Tab | Dock Menu |
| Esc | Leave full-screen, or close Picture and Audio Sync |

**Quick Menu** is on the stream. It holds Screenshot, Video Clip, Marker, Captures, Camera, and Output. Opening it, or the Dock Menu, ducks the game audio and dims the picture until it closes. Scrolling a menu, or dragging its scrollbar, keeps the controls on screen.

Captures can be deleted from the gallery. The X on a thumbnail asks first. Discord opens the Discord app with the file ready to paste. YouTube and Drive open that site and the folder with the file selected.

**Picture** hides the buttons and the readout. That control is a red **UI** button. When the UI is off, an eye button brings it back. It still fades with the mouse and comes back when you move. While a recording is running with the UI off, a red circle and the timer stay in the top-left corner. While the UI is on, that recording clock is marked in red in the readout.

Right-click the picture, or open **Picture** and pick a monitor, to project that picture fullscreen. Esc, or a right-click on the projector, closes it. The Vita is only opened once, so the projector shows the same picture as the main window.

On the setup page, **Open on this display** chooses which screen Vita Dock uses when it starts. **Report Issues** opens a new GitHub issue.

| Button | What it does |
| --- | --- |
| UI | In Picture. Hides the on-screen controls and the corner readout. An eye button brings them back. |
| Full-screen | An icon. Fills the screen in a window. Press F or Esc to leave. |
| 30 / 60 low | 960×544 at 30, or a lower-quality 60. |
| Fit | Cycles Fit, Fill, and Pixel. Fit letterboxes, Fill crops the edges, and Pixel keeps whole pixels. |
| AI | A spark icon. Cycles a sharper picture at 720, 1080, and 1440, then off. The frame keeps the Vita's own shape. |
| Picture | Brightness, contrast, saturation, sharpness, CRT overlay, color, filters in captures, and the fullscreen projector. |
| USB / AUX | Picks the audio source. See below. |
| Volume | Click the speaker to mute. Hover it to change the level. |
| Snapshot | Saves the current frame. |
| Rec | Records the picture and the audio you are hearing. Press again, or press R, to stop and save. |

Waiting-screen themes are Default, PS1, PS2, PS3, PS4 (the starting choice), PS5, PS Vita, and PSP. The choice is remembered. The theme button is not shown once the picture is live. Setup text on PS1 and PS2 has a thin black outline so it stays readable. A couple of extra themes can show up.

## Picture

**AI** can raise the Vita picture to 720p, 1080p, or 1440p without stretching it. These are the live stream at 1080.

![Vita home screen in Vita Dock at 1080](screenshots/stream-1080-home.png)

![Gameplay in Vita Dock at 1080](screenshots/stream-1080-play.png)

**Picture** is where the rest of the image controls live.

- True color, or limited color.
- Color assist. It starts off.
- Brightness, contrast, saturation, and sharpness.
- CRT filters for older games: Scan, Slot, and Shadow, in a 16:9 or 4:3 frame.
- A choice to include those filters in screenshots and recordings.
- A fullscreen projector onto another monitor.

The Scan filter on a 4:3 game.

![Scan CRT filter on a 4:3 game](screenshots/crt-scan-path.png)

![Scan CRT filter, closer on the same game](screenshots/crt-scan-castle.png)

The Slot filter on a 4:3 game.

![Slot CRT filter on a 4:3 game](screenshots/crt-slot-hall.png)

The Shadow filter on a 4:3 game.

![Shadow CRT filter on a 4:3 game](screenshots/crt-shadow-yard.png)

## Audio

USB and AUX are separate. Only the one you pick is played.

**USB.** Uses the microphone that belongs to the same Vita device. On Windows, Vita Dock turns the usual noise processing off. USB Stream Control has to be streaming for that device to appear. If the status says there is no USB audio, use AUX. The microphone button on the stream opens this list.

**AUX.** Plug a 3.5 mm cable from the Vita headphone jack into the computer's line-in or headset jack. Choose AUX, then pick that input. This skips the USB audio path, so it is the lower-delay option on a handheld PC.

**Output**, in Quick Menu, picks the speakers. Default is first. A missing device falls back.

**Audio Sync** nudges the sound earlier or later. **Mix On** / **Mix Off** is a louder, wider playback of the same audio. A recording hears what you hear, including Mix and the volume.

**Mute System Sounds**, under **Start Stream**, turns the app's own clicks and chimes on or off. The button shows a speaker, or a muted speaker when they are off. The choice is remembered.

## Recording

**Rec** saves an MP4 of the picture you are seeing and whichever audio source is playing (USB or AUX), at the current volume. That includes the AI upscale and the color settings. The on-screen buttons are not in the file. The frame rate follows the stream, 30 or 60.

The control above **Rec** sets the recording resolution without changing the live picture: **Current** (follows the AI level), **Native**, **720**, **1080**, or **1440**. **Picture** can include the CRT filters in that file and in screenshots, or leave them out.

Press **Rec** again, or press R, to stop. Clips go to the Videos folder, in a folder named Vita Dock, unless you pick another folder from the setup page. Screenshots have their own folder under Pictures. The setup page can open either folder. The corner readout shows the recording clock in red while it is recording. If the UI is hidden, the red dot and the timer stay.

On a lighter computer, the saved file may be encoded a step smaller so the conversion can finish. The resolution you picked is kept when the machine can encode it.

## Updates

The setup page shows **Version 3.5.0** under **USB VIDEO**, next to a link that opens the [Releases page](https://github.com/BulbaTrainerYT/vita-dock-app/releases). The app can tell you if a newer release exists. It does not download or replace itself. What changed is in [CHANGELOG.md](CHANGELOG.md).

## If the picture does not appear

- The cable has to carry data. Try another cable and another USB port.
- The Vita has to be on, `udcd_uvc` has to be the only USB video plugin under `*KERNEL`, and streaming has to be turned on in USB Stream Control.
- Another program may be holding the camera. Close it and start Vita Dock again.
- Pick the PSVita camera yourself if the list shows several devices.
- A black frame with the stream turned on usually means the Vita is asleep or the screen is off.
- On Linux, your user needs the `video` group. The steps are in `SETUP.txt` inside the Linux zip.

## Build from source

The desktop app is built from this repository.

```bash
npm install
npm run build:desktop
```

That writes `desktop/app.js` and `desktop/app.css`. The `desktop` folder is the Electron app. The release builds use Electron 35.7.5.

## Discord Presence

This is not part of Vita Dock, and it is not required for the picture. [VitaPresence](https://github.com/AegiosOT/VitaDiscordPresence) is a separate plugin and tray app. The plugin tells the computer which game is open. The tray app tells the Discord desktop app. Friends then see the game name, artwork, and how long it has been running.

![Discord showing Touch My Katamari on a PlayStation Vita, with the time played](screenshots/discord-presence.png)

The USB stream cannot do this by itself. The picture is only the screen. Vita Dock does not install the plugin and does not talk to Discord.

You need a Vita with HENkaku and taiHEN, the Vita and the computer on the same Wi-Fi, and the Discord desktop app running and signed in. Discord in a browser cannot show this. VitaPresence's published apps are for Windows and Mac. There is no Linux build on their [2.0.0 release](https://github.com/AegiosOT/VitaDiscordPresence/releases/tag/v2.0.0).

Their own plugin steps are in the [VitaPresence setup](https://github.com/AegiosOT/VitaDiscordPresence/blob/master/mac/README.md#2-install-the-plugin-on-the-vita).

1. Download `VitaPresence.skprx`. Use [v1.1 from their releases](https://github.com/AegiosOT/VitaDiscordPresence/releases) if that file is listed. It also sends the PlayStation Store content ID, which is how the store picture is chosen. If it is not listed, the original [v1.0 plugin](https://github.com/Electry/VitaPresence/releases/download/v1.0.0/VitaPresence.skprx) still works. The app then looks the game up by name. Replacing the old file is enough when you update.
2. Copy `VitaPresence.skprx` to `ux0:tai/` with VitaShell, over USB or FTP.
3. Open the taiHEN config the Vita actually uses. That is `ux0:tai/config.txt` when that file exists, and `ur0:tai/config.txt` otherwise. Add the plugin under `*KERNEL`. Leave the USB video plugin there too.

```txt
*KERNEL
ux0:tai/VitaPresence.skprx
```

4. Reboot the Vita. A kernel plugin loads only at boot.
5. On the computer, install the Discord desktop app and leave it running.
6. Install the VitaPresence tray app from the same [2.0.0 release](https://github.com/AegiosOT/VitaDiscordPresence/releases/tag/v2.0.0):
   - Windows: [VitaPresence-2.0.0-windows-x64.zip](https://github.com/AegiosOT/VitaDiscordPresence/releases/download/v2.0.0/VitaPresence-2.0.0-windows-x64.zip). Unzip it and run `VitaPresence.exe`. It sits in the notification area. Windows on ARM uses [the arm64 zip](https://github.com/AegiosOT/VitaDiscordPresence/releases/download/v2.0.0/VitaPresence-2.0.0-windows-arm64.zip) instead.
   - Mac: [VitaPresence-2.0.0-macOS.zip](https://github.com/AegiosOT/VitaDiscordPresence/releases/download/v2.0.0/VitaPresence-2.0.0-macOS.zip). Move `VitaPresence.app` to Applications. macOS 13 or later. Allow local network access when macOS asks. That is how it finds the Vita.
7. Wake the Vita and open a game. The first search can take a few seconds. After that it asks the Vita directly. You do not create a Discord application, and you do not type an address.

Unplugging the USB cable does not clear the Discord status. Closing VitaPresence, or the Vita leaving the network, does. Vita games, homebrew, and PSP or PS1 games in Adrenaline can show. This is their project, not part of Vita Dock, and it is not affiliated with Sony or Discord.

## Bluetooth Controllers

This is optional, and it is not part of Vita Dock. [VitaControl](https://github.com/Hydr8gon/VitaControl) lets a hacked Vita use a Bluetooth gamepad. The Vita plays the game. The pad is only the buttons. Vita Dock does not install the plugin, and the USB picture does not need it.

You need HENkaku and taiHEN. Take out older controller plugins first if they are listed: `ds3vita`, `ds4vita`, `ds34vita`, and `X1Vita`. Two Bluetooth controller plugins at once will fight, and neither pad will behave. Leave `udcd_uvc` in place. That one is the picture.

VitaControl supports a DualShock 3, DualShock 4, DualSense, DualSense Edge, Xbox One pad, and a Switch Pro Controller. The current build is the rolling release, [vitacontrol.zip](https://github.com/Hydr8gon/VitaControl/releases/download/release/vitacontrol.zip), from the [releases page](https://github.com/Hydr8gon/VitaControl/releases).

1. Unzip `vitacontrol.zip` and copy `vitacontrol.skprx` to `ur0:tai/` with VitaShell, over USB or FTP. If your plugins live in `ux0:tai/`, put it there instead.
2. Open the config taiHEN actually reads. That is `ux0:tai/config.txt` when that file exists, and `ur0:tai/config.txt` otherwise. Add the plugin under `*KERNEL`, with the path that matches where you copied the file.

```txt
*KERNEL
ur0:tai/vitacontrol.skprx
```

3. Reboot the Vita. A kernel plugin loads only at boot.
4. On the Vita, open Settings, then Devices, then Bluetooth Devices. Turn Bluetooth on.
5. Put the controller in pairing:
   - DualShock 4: hold Share and the PS button until the light bar flashes.
   - DualSense or DualSense Edge: hold Create and the PS button until the light bar flashes.
   - DualShock 3: hold the PS button until the lights flash.
   - Xbox One: hold the pair button on the top until the Xbox button blinks quickly.
   - Switch Pro Controller: hold the small sync button on the top until the lights slide.
6. When the Vita lists the controller, connect to it.

The first connection often pairs, then does nothing. The buttons, sticks, or shoulders sit dead. That first link is only the Bluetooth handshake. Reboot the Vita once after that first successful pair so the controller driver finishes loading. Turn the controller on again after the reboot. It should reconnect without pairing from scratch.

If it is still dead after that reboot, turn Bluetooth off and on, forget the controller in the list, pair it again, and reboot one more time. Do not keep the old ds3, ds4, or Xbox plugins installed while you test.

After that, turning the controller on is enough. You do not pair it every time. This is Hydr8gon's project, not part of Vita Dock, and it is not affiliated with Sony, Microsoft, or Nintendo.

