# 음성 시험실

기존 시험 레슨과 분리된 시험 화면입니다. 기기 안에서 도는 음성 인식과 미리 만든 원어민 음성을 시험합니다. 마이크 소리는 기기 밖으로 보내지 않고 저장하지 않습니다.

| 파일 | 출처 | 라이선스 |
|---|---|---|
| `model/*.onnx` | @moonshine-ai/moonshine-js 0.1.29 (Moonshine tiny 영어) | MIT |
| `lib/ort*` | onnxruntime-web 1.31.1 | MIT |
| `lib/llama-tokenizer.js` | llama-tokenizer-js | MIT |
| `audio/*.mp3` | Qwen3-TTS 1.7B VoiceDesign(다정한 선생님 목소리)으로 생성 | Apache-2.0 |

판정 기준(`judge.js`)은 합성 목소리로 맞춘 임시값입니다.
