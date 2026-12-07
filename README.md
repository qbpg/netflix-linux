<p align="center">
  <br>
  <img align="middle" src="assets/icons/icon.png" width="84" height="84" alt="Netflix N">
  &emsp;<strong>×</strong>&emsp;
  <img align="middle" src="assets/icons/tux.png" width="71" height="84" alt="Tux, the Linux mascot">
  <br><br>
  <a href="#résumé-français">Lire en français ↓</a>
</p>

Netflix X Linux is an unofficial desktop client for Netflix, based on [u61d/netflix-linux](https://github.com/u61d/netflix-linux). It adds a TV-inspired genre strip, an optional dark glass theme and desktop controls around the Netflix website.

This edition was developed by [qbpg](https://github.com/qbpg).

## English summary

- Browse nine genres from the home page. Each tile has its own typography and opens the corresponding Netflix category.
- Toggle the theme or enable **Reduced effects** under **Controls → Settings**. Desktop features include media shortcuts, MPRIS on Linux, and a local watch queue and history.
- Sign in directly through the Netflix website in the app. A Netflix subscription is required for playback.

### Download and install on Linux

Download the x86-64 file for your system. Open a terminal in the download folder and run the matching command.

| System                                                                                  | Download                          | Install or run                                                                    |
| --------------------------------------------------------------------------------------- | --------------------------------- | --------------------------------------------------------------------------------- |
| <img src="docs/distro-icons/cachyos.svg" alt="" width="18"> CachyOS                     | [Pacman package][pacman-download] | `sudo pacman -U ./netflix-linux-2.3.0.pacman`                                     |
| <img src="docs/distro-icons/archlinux.svg" alt="" width="18"> Arch Linux                | [Pacman package][pacman-download] | `sudo pacman -U ./netflix-linux-2.3.0.pacman`                                     |
| <img src="docs/distro-icons/debian.svg" alt="" width="18"> Debian                       | [DEB package][deb-download]       | `sudo apt install ./netflix-linux_2.3.0_amd64.deb`                                |
| <img src="docs/distro-icons/ubuntu.svg" alt="" width="18"> Ubuntu                       | [DEB package][deb-download]       | `sudo apt install ./netflix-linux_2.3.0_amd64.deb`                                |
| <img src="assets/icons/tux.png" alt="" width="16"> Other compatible Linux distributions | [AppImage][appimage-download]     | `chmod +x ./Netflix-X-2.3.0-x86_64.AppImage && ./Netflix-X-2.3.0-x86_64.AppImage` |

[pacman-download]: https://github.com/qbpg/netflix-linux/releases/download/v2.3.0-netflix-x.1/netflix-linux-2.3.0.pacman
[deb-download]: https://github.com/qbpg/netflix-linux/releases/download/v2.3.0-netflix-x.1/netflix-linux_2.3.0_amd64.deb
[appimage-download]: https://github.com/qbpg/netflix-linux/releases/download/v2.3.0-netflix-x.1/Netflix-X-2.3.0-x86_64.AppImage

After installing a Pacman or DEB package, open **Netflix X** from your application menu or run `netflix-linux`.

### Build from source

Build on Linux with Git, Node.js 22 and npm. The packages are written to `dist/`. [electron-builder Linux targets](https://www.electron.build/v26/docs/targets/)

```bash
npm ci
npm run build:linux
```

Windows was used for development and UI checks. GitHub Actions built the Linux packages. Installation, Wayland/X11 behavior and protected playback still need testing on Linux. Electron uses the Castlabs build with Widevine support. Netflix playback and HD or 4K resolution have not been verified.

## Résumé français

Netflix X est un client non officiel pour Linux. Il ajoute un thème sombre et une rangée de genres inspirée des interfaces TV, avec une typographie différente pour chaque tuile. Le mode **Effets réduits** est accessible dans les réglages.

Cette version est développée par [qbpg](https://github.com/qbpg).

La compilation prévoit un paquet Pacman pour Arch et CachyOS, un `.deb` pour Debian et Ubuntu, et une AppImage. Ces paquets restent à tester sur Linux. Windows a servi aux vérifications de l’interface.

### Raccourci Windows pour le développement

Depuis le dossier du projet dans PowerShell, après `npm.cmd ci` :

```powershell
npm.cmd start -- "--user-data-dir=$PWD\.netflix-user-data"
```

## License

[MIT](LICENSE). Original project copyright © 2025 u61d. Netflix X is an independent project with no affiliation with Netflix. The Netflix name and N mark belong to their respective owner.

[Tux artwork](https://commons.wikimedia.org/wiki/File:Tux.png) by Larry Ewing (lewing@isc.tamu.edu), created with The GIMP and reused with attribution.

Distribution icons are from [Simple Icons](https://github.com/simple-icons/simple-icons). Their trademarks belong to their respective owners.
