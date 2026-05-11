# Unreal Sample Project

This folder is for company-PC-only Unreal Pixel Streaming practice.

Do not commit Unreal Engine binaries, generated build output, DerivedDataCache, packaged builds, or a downloaded `PixelStreamingInfrastructure` checkout. The React app in this repository should remain small and portable; Unreal assets and engine-side downloads belong on the company PC.

## Recommended Local Layout

Use this repository only for notes and lightweight configuration:

```text
PixelStreamingDemo/
  src/                       # React dashboard
  docs/                      # setup notes and hardware records
  unreal/
    README.md                # this guide
    WaterNetworkSample/      # local Unreal sample project, company PC only
    PixelStreamingInfrastructure/ # local download, ignored by git
```

## Create A Local Unreal Sample

Run these steps on the Ubuntu company PC where Unreal Engine is already installed.

1. Open Unreal Editor.
2. Create a new Games project from a simple template such as Third Person.
3. Name it `WaterNetworkSample`.
4. Save it under this folder:

```text
<repo-root>/unreal/WaterNetworkSample
```

5. Enable the Pixel Streaming plugin in Unreal Editor.
6. Restart Unreal Editor when prompted.
7. Run the sample once in the editor to confirm the scene opens.

## Git Rules

These paths are intentionally ignored:

```text
unreal/**/Binaries/
unreal/**/Build/
unreal/**/DerivedDataCache/
unreal/**/Intermediate/
unreal/**/Saved/
unreal/PixelStreamingInfrastructure/
```

If the sample project becomes important to share later, commit only small source/config files after checking file sizes:

```text
unreal/WaterNetworkSample/*.uproject
unreal/WaterNetworkSample/Config/
unreal/WaterNetworkSample/Source/
```

Do not commit large `.uasset` or `.umap` files unless the team decides to use Git LFS.

## Next Pixel Streaming Check

After the sample opens in Unreal:

1. Download the Pixel Streaming infrastructure version that matches the Unreal Engine version.
2. Keep it at `unreal/PixelStreamingInfrastructure/`.
3. Start the signalling server.
4. Open the signalling server URL in a browser.
5. When the stream works in the browser, connect the React app in real mode:

```bash
VITE_PIXEL_STREAMING_MODE=real
VITE_PIXEL_STREAMING_SIGNALLING_URL=ws://localhost:8888
npm run dev
```

The current `RealPixelStreamingClient` is a React-side shell. Once the exact Unreal and Pixel Streaming frontend package versions are confirmed, replace its internals while preserving the `PixelStreamingClient` interface.
