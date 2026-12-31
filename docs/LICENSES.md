# Third-Party Licenses & Commercial Usage Verification

All core dependencies integrated into **RJ TechCare AI Video Studio** are free and open-source. Review any optional model/API terms before commercial distribution.

| Component | License | Commercial Use | Notes |
| --- | --- | --- | --- |
| React / React DOM | MIT | Yes | UI & Remotion rendering |
| TypeScript | Apache-2.0 | Yes | Type safety |
| Vite | MIT | Yes | Frontend build & dev server |
| Tailwind CSS | MIT | Yes | Styling |
| Zustand | MIT | Yes | State management |
| Framer Motion | MIT | Yes | Application UI animations |
| Lucide Icons | ISC | Yes | UI icons |
| Three.js | MIT | Yes | 3D projection math |
| @react-three/fiber | MIT | Yes | Optional WebGL 3D scene support |
| GSAP | GreenSock Standard License | Yes (non-reselling SaaS) | Check GreenSock license if building a paid video-SaaS product that charges users for animation tools |
| Remotion | Remotion License | Free for individuals & small teams (≤3 people) | Larger commercial companies require a Remotion Company License — see https://remotion.dev/license |
| FastAPI | MIT | Yes | Python REST backend |
| Uvicorn | BSD-3-Clause | Yes | ASGI server |
| Pydantic | MIT | Yes | Schema validation |
| httpx | BSD-3-Clause | Yes | Async HTTP client |
| Pillow | MIT-CMU (HPND) | Yes | Image handling |
| Faster-Whisper | MIT | Yes | Optional local ASR (model weights: MIT/Whisper) |
| Piper TTS | MIT | Yes | Optional local neural TTS (verify individual `.onnx` voice model cards) |
| eSpeak NG | GPL-3.0 | Yes (separate CLI binary) | Invoked as an external subprocess |
| FFmpeg / FFprobe | LGPL-2.1+ / GPL-2.0+ | Yes (external CLI binary) | Build configuration dependent; invoked as subprocess |
| Ollama | MIT | Yes | Optional local LLM runner (verify chosen model licenses, e.g. Llama 3.2 Community License) |
| Pexels / Pixabay APIs | Free stock licenses | Yes (with attribution best practice) | Optional user-supplied API keys; no unauthorized scraping |

## Optional AI Lip-Sync Evaluation Notes

- **MuseTalk**: MIT code license (GPU recommended). Generally commercial-friendly; verify pretrained component weights before commercial resale.
- **Wav2Lip**: Standard released weights carry non-commercial research restrictions. **Not bundled** in this project.
