# 톡톡

듣고 따라 말하는 어린이 영어 웹앱입니다. 아기 고양이를 키우며 레벨 1(쉬운 단어 96개), 레벨 2(글자 소리와 짧은 단어 46개), 레벨 3(생활 문장 40개)을 배웁니다.

- `content/`: 학습 내용(단원, 칭찬 말, 레벨 찾기 문제)
- `engine/`: 레슨 만들기, 채점, 진도·출석 규칙
- `platform/audio.js`: 소리 재생, 음성 인식, 녹음
- `ui/`: 화면
- `config.js`: 설정값. 파일을 고쳐 올릴 때 `version`과 `index.html`의 `?v=` 숫자를 함께 올리면 바로 반영됩니다.
- `audio/`: 원어민 음성(Qwen3-TTS로 생성, Apache-2.0)
- `lab/`: 음성 시험실(별도 화면). `lesson-data.js`는 시험실이 씁니다.

이름과 학습 기록은 기기 안(localStorage)에만 저장합니다. 음성 인식은 브라우저 기능을 쓰므로 말소리가 브라우저 제조사의 서버에서 처리될 수 있습니다.

## 단원 추가·수정

`content/level1/`~`level3/`의 단원 파일에서 `words`에 단어를, `lessons`에 레슨을 한 줄씩 추가합니다. 새 파일은 `content/list.js`의 `files`에 적습니다. `accept`는 음성 인식이 잘못 들어도 맞게 볼 말입니다. 실수가 있으면 어른 화면 「내용 확인」에 나옵니다.

단원의 `kind`가 문제 종류를 정합니다. 없음: 단어, `phonics`: 글자 소리(단어에 `letter`, `sound`), `read`: 짧은 단어 읽기, `sentence`: 문장(단어에 블록 `tokens`, 남는 블록 `extra`, 마지막 블록을 빈칸으로 낼 수 있으면 `blank`).

## 그림

`img/words/`의 그림은 이 앱을 위해 직접 그린 것입니다. 그림을 더하려면 파일을 넣고, 단어 id와 이모지를 파일 이름에 짝지은 `art-map.json`으로 `node tools/make-art.js art-map.json`을 실행합니다(`content/art.js`가 다시 만들어집니다).

## 자연스러운 목소리

`audio/`에 mp3를 넣고 `node tools/make-audio.js`를 실행하면 소리 목록과 느린 소리가 만들어집니다. 파일이 없는 말은 기기 목소리로 읽습니다.
