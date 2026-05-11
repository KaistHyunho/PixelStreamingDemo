# Unreal Pixel Streaming Local Runbook

## Purpose

Use a basic Unreal template project to verify Pixel Streaming before the company simulation project is available.

## Prerequisites

- Unreal Engine 5.x
- Pixel Streaming plugin enabled in the Unreal project
- GPU with hardware encoder support
- Node.js
- PixelStreamingInfrastructure branch matching the Unreal Engine version

## Local Verification Flow

1. Create an Unreal Third Person Template project.
2. Enable the Pixel Streaming plugin.
3. Run the project as a standalone app or packaged build.
4. Run the matching PixelStreamingInfrastructure signalling server.
5. Connect the Unreal app to the signalling server.
6. Open the signalling server URL in a browser.

## Success Criteria

- Browser displays the Unreal sample stream.
- Browser keyboard and mouse input controls the sample scene.
- Reconnection works after closing and reopening the browser tab.
- The signalling URL is known and can be placed in `VITE_PIXEL_STREAMING_SIGNALLING_URL`.

## Values To Record

- Unreal Engine version:
- PixelStreamingInfrastructure branch:
- Signalling server URL:
- Streamer port:
- Browser test result:
- React integration note:
