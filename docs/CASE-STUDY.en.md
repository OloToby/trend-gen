# Case study: Trend-Gen

## Starting point
Version 1 was an interface with simulated data: no audio processing, no generation, and none of the advertised encryption. Version 2 does less, but does it.

## Architecture
```mermaid
flowchart LR
  F[Audio file] --> D[Web Audio]
  D --> C[Pick energetic passages]
  C --> V[720 x 1280 canvas]
  D --> S[Audio stream]
  V --> R[MediaRecorder]
  S --> R --> O[MP4 or WebM]
```

## Decisions and trade-offs
| Decision | Gain | Cost |
|---|---|---|
| In-browser rendering | No server, track never uploaded | Real-time creation, tab must stay visible |
| MediaRecorder | No encoding dependency | Format depends on the browser |
| Energy-based clip choice | Explainable and instant | Does not detect a chorus as such |
| One visual template | Legible and consistent | Little customisation |

## Verification
Five tests on clip selection. In Edge, a 720 x 1280 MP4 of about 7.5 s was created from the synthetic sample and read back by the browser. Not tested on Safari, Firefox, mobile or commercial tracks; the sound of the output file was not listened to.

## Next steps
More templates, synced lyrics, faster-than-real-time rendering with WebCodecs.
