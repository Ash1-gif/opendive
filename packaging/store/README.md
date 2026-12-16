# Microsoft Store build

The x64 MSIX contains OpenDive, the bundled [Cua Driver](../../docs/cua-driver.md) and an optional [Xbox Game Bar widget](https://learn.microsoft.com/en-us/xbox/game-bar/guide/pkg-manifest) for Windows desktop. Its Show and Stop arguments are fixed in the manifest. The widget opens or stops OpenDive. Desktop input still goes through Cua Driver. Opening the desktop app honors the automatic listening preference.

Use PowerShell 7 on Windows x64 with Visual Studio 2022 C++ and UWP tools and Windows SDK 10.0.26100.0. Run `npm ci` in the project root. The build downloads the [Game Bar SDK](https://www.nuget.org/packages/Microsoft.Gaming.XboxGameBar/7.3.2607010) from NuGet and verifies its checksum.

Supply the three product identity fields from Partner Center and a new output directory outside the repository.

```powershell
./packaging/store/Build.ps1 -Identity $packageName -Publisher $publisherCN -DisplayName $publisherDisplayName -OutputDirectory $newBuildPath
```

The build checks the packaged source files and extracts the unsigned MSIX using MakeAppx. Microsoft signs the Store release. Increase the application version before subsequent releases.

Run `npm run check` and `npm run smoke`. On a signed installation, choose **Skip for now** and type `label Hello`. Test **Win+G → Widgets → OpenDive** with the desktop app closed and running. Check Show, Stop, closing and reopening the widget, and the update and privacy links in the tray. Confirm that Show reuses the running instance.

See [Microsoft's distribution guide](https://learn.microsoft.com/en-us/xbox/game-bar/guide/distribution) for Store submission and Game Bar discovery.
