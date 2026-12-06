<p align="center">
  <br>
  <img align="middle" src="assets/icons/icon.png" width="84" height="84" alt="Netflix N">
  &emsp;<strong>×</strong>&emsp;
  <img align="middle" src="assets/icons/tux.png" width="71" height="84" alt="Tux, the Linux mascot">
  <br><br>
  <a href="#résumé-français">Lire en français ↓</a>
</p>

Netflix X Linux is an unofficial desktop client for Netflix, based on [u61d/netflix-linux](https://github.com/u61d/netflix-linux). It adds a TV-inspired genre strip, an optional dark glass theme and desktop controls around the Netflix website.

## English summary

- Browse nine genres from the home page. Each tile has its own typography and opens the corresponding Netflix category.
- Toggle the theme or enable **Reduced effects** under **Controls → Settings**. Desktop features include media shortcuts, MPRIS on Linux, and a local watch queue and history.
- Sign in directly through the Netflix website in the app. A Netflix subscription is required for playback.

### Linux packages

After a successful [Linux build on GitHub Actions](https://github.com/qbpg/netflix-linux/actions/workflows/build.yml), sign in and download the artifact for your system. Extract the ZIP before installing the package.

- **arch-cachyos** contains the Pacman package for both Arch Linux and CachyOS.
- **debian-ubuntu** contains the DEB package.
- **linux-appimage** contains the AppImage for compatible Linux distributions.

| System                               | Build command            | Status                                                           |
| ------------------------------------ | ------------------------ | ---------------------------------------------------------------- |
| Arch Linux and CachyOS               | `npm run build:pacman`   | Pacman target configured. Installation and playback untested.    |
| Debian and Ubuntu                    | `npm run build:deb`      | DEB target configured. Installation and playback untested.       |
| Other compatible Linux distributions | `npm run build:appimage` | AppImage target configured. Distribution compatibility untested. |

Build on Linux with Git, Node.js 22 and npm. The packages are written to `dist/`. [electron-builder Linux targets](https://www.electron.build/v26/docs/targets/)

```bash
npm ci
npm run build:linux
```

On Arch, install the `.pacman` file with `sudo pacman -U ./dist/<package>.pacman`. On Debian or Ubuntu, install the `.deb` with `sudo apt install ./dist/<package>.deb`. Replace `<package>` with the generated file name. For an AppImage, make the file executable and run it from your desktop session.

Windows was used for development and UI checks. Linux packages, Wayland/X11 behavior and protected playback still need testing. Electron uses the Castlabs build with Widevine support. Netflix playback and HD or 4K resolution have not been verified.

## Résumé français

Netflix X est un client non officiel pour Linux. Il ajoute un thème sombre et une rangée de genres inspirée des interfaces TV, avec une typographie différente pour chaque tuile. Le mode **Effets réduits** est accessible dans les réglages.

La compilation prévoit un paquet Pacman pour Arch et CachyOS, un `.deb` pour Debian et Ubuntu, et une AppImage. Ces paquets restent à tester sur Linux. Windows a servi aux vérifications de l’interface.

### Raccourci Windows pour le développement

Depuis le dossier du projet dans PowerShell, après `npm.cmd ci` :

```powershell
npm.cmd start -- "--user-data-dir=$PWD\.netflix-user-data"
```

## License

[MIT](LICENSE). Original project copyright © 2025 u61d. Netflix X is an independent project with no affiliation with Netflix. The Netflix name and N mark belong to their respective owner.

[Tux artwork](https://commons.wikimedia.org/wiki/File:Tux.png) by Larry Ewing (lewing@isc.tamu.edu), created with The GIMP and reused with attribution.
