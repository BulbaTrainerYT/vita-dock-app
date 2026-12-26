# Changelog

## 3.5.0

- Vita Dock no longer starts with Windows, and it no longer starts when you sign in on Linux. Minimize sends the window to the tray. The X asks **Close Vita Dock?** and quits if you say yes. The tray icon is still the Vita, and plugging in a Vita while the window is hidden still opens the stream.
- **Quick Menu** holds screenshots, clips, markers, the camera, and the speaker output. Opening Quick Menu or the Dock Menu ducks the game audio and dims the picture until it closes.
- The microphone button opens the audio-source list above the bar. Speaker output is in Quick Menu, with Default first. A missing device falls back.
- **Last Session** on the setup page shows how long the last live picture stayed up. That clock only counts while the Vita picture is on screen.
- **Theme Animations** sits under the display picker. Turning it off freezes the waiting-screen animation in place.
- The live picture is drawn straight from the camera, one frame at a time, which cuts the delay. If that path is missing, it falls back to the video player.
- **Picture** is where the UI is hidden. That control is the red **UI** button. When the UI is off, an eye button brings it back.
- Color assist starts off.
- Full-screen is an icon. AI upscale uses a spark icon.
- Captures can be deleted from the gallery. The X on a thumbnail asks first.
- Discord opens the Discord app with the file ready to paste. YouTube and Drive open that site and the folder with the file selected.
- Scrolling a menu, or dragging its scrollbar, keeps the stream controls on screen. Scrollbars are rounded.
- Minimizing plays a short sound.

## 3.0.0

Everything below is new since 2.0.0. That includes 2.5.0, which was never uploaded.

- Vita Dock can start with Windows, or when you sign in on Linux, and wait in the tray. The tray icon is the Vita. The X in the top-right hides the window there and leaves the app running. Minimizing keeps it on the taskbar. **Close Vita Dock** quits. Plugging in a Vita while the app is in the tray opens the stream, with a short loading screen until the picture is there.
- A keyboard or a controller can run setup and the stream. Arrows or the D-pad move a highlight. Enter or A uses it. Tab or the menu button opens the **Dock Menu**. The prompts match that device and fade when you click with the mouse.
- Switch the stream to 60 fps, or keep the 30 fps picture. **AI** can raise that picture to 720p, 1080p, or 1440p. Fit, Fill, and Pixel keep the Vita's shape.
- **Picture** adds true color, a limited color option, color assist, brightness, contrast, saturation, and sharpness. It also adds CRT filters for older games, Scan, Slot, and Shadow, with a 16:9 or 4:3 frame.
- Audio comes up with less delay. USB skips Windows noise processing. AUX is the lower-delay path. **Audio Sync** lines the sound up with the picture. **Mix** makes that same audio louder and wider. The app has its own UI sounds, and **Mute System Sounds** turns them off.
- **Rec** records the picture you are seeing, including the AI upscale and color, as an MP4 at 30 or 60 fps. A control above Rec sets the recording resolution: Current, Native, 720, 1080, or 1440. **Picture** can include or leave out the CRT filters in recordings and screenshots. Setup opens the recordings folder and the screenshots folder, and you can point each one somewhere else.
- **UI** hides the on-screen controls. While recording, the timer stays on screen, including in the top-left when the UI is off. **Disconnect** leaves the picture. **Forget saved device** lets you pick the camera again.
- Full-screen fills the screen in a window. Right-click the picture, or open **Picture**, to project the stream fullscreen on another monitor. **Open on this display** chooses the screen Vita Dock uses when it starts.
- PS Vita and PSP join the waiting-screen themes. The waiting screen sits closer to a PlayStation console. A couple of extra themes can show up.
- The setup page can tell you when a newer release exists, and **Report Issues** opens a GitHub issue. The app still does not download or replace itself.
- A 64-bit Linux build. The setup steps are in `SETUP.txt` inside that zip.

## 2.0.0

- The first launch stays on the setup page until you press **Start Stream**. After that, the saved Vita opens on its own, including after a replug.
- **Rec** records the Vita picture and the audio you are hearing. Press it again, or press R, to stop. Clips save to `Videos\Vita Dock`. The on-screen buttons are not in the file. The corner shows REC and the length, then Saved.
- **Mute** silences the Vita and leaves the volume slider where it is.
- **Mute Connection Chime** turns off the sound that plays when the picture connects. The volume slider does not change that chime.
- Fit and Fill keep the Vita's shape. Fit letterboxes. Fill crops the edges instead of stretching the frame.
- PS1 and PS2 waiting-screen themes, next to PS4, PS3, PS5, and the plain theme. The choice is remembered.
- The setup page shows the version and a GitHub link. The app does not download or replace itself.
- A 64-bit Linux build. The setup steps are in `SETUP.txt` inside that zip.

## 1.0.0

- Opens the saved Vita camera on launch, and reconnects after a replug.
- Connect sound when the picture comes up.
- Full-screen. The buttons and the resolution readout hide until you move the mouse.
- Fit, Fill, and Pixel scaling.
- Optional sharpen that keeps the Vita's own shape.
- USB audio from the Vita, or a 3.5 mm cable into the PC line-in.
- Console waiting-screen themes and a plain theme.
- Snapshot of the current frame.
