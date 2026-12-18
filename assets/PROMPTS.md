# 그림 생성 프롬프트

모두 4장입니다: **손님 시트 2장** + **배경 6장**(배경은 한 장씩).
결과 이미지를 그대로 보내 주면 Claude가 잘라서, 배경을 지우고, 크기를 맞춰 `assets/`에 넣습니다.

## 공통 그림체 (모든 프롬프트 끝에 붙어 있음)

```
Style: flat 2D cartoon illustration for a children's educational game, clean simple shapes, thick consistent dark brown outlines (#4A2A18), minimal soft shading, warm cozy colors, Korean night street-food market mood. No text, no letters, no numbers, no logos, no watermark.
```

## 생성 팁
- 첫 장이 마음에 들면, 다음 장을 만들 때 **그 그림을 첨부**하고 프롬프트 맨 앞에 `Same art style and same outline as the attached image.`를 붙이세요. 그림체가 맞춰집니다.
- 투명 배경을 지원하는 도구(예: ChatGPT 이미지)라면 손님 시트의 `solid flat pure green (#00FF00) background`를 `transparent background`로 바꿔도 됩니다.
- 칸이 조금 삐뚤어지거나 간격이 고르지 않아도 괜찮습니다. 캐릭터끼리 **붙어 있지만 않으면** 잘라낼 수 있습니다.

---

## 1. 손님 시트 A — c1~c4 (비율 3:4, 세로)

한 줄 = 한 손님, 세 칸 = 표정 3개(기다림 → 지루함 → 화남)

```
A character expression sheet in a grid of 3 columns and 4 rows (12 portraits), on a solid flat pure green (#00FF00) background with no shadows, no gradients, no grid lines, no borders.

Each ROW is one character. The three COLUMNS show that same character with three expressions:
- column 1: happy and eager — big smile, sparkling eyes, looking hungry
- column 2: neutral and a little bored — flat mouth, half-closed eyes
- column 3: annoyed and impatient — frown, puffed cheeks, small red anger mark near the head
Face, hair, clothes, size and position must stay identical across the three columns; only the expression changes.

Every portrait: facing the viewer, head and upper chest only, the bottom edge cut perfectly straight and horizontal at mid-chest, centered in its cell, with wide empty space between portraits. Portraits never touch or overlap. Nobody wears green.

Row 1: a cheerful 8-year-old Korean boy, round face, short black bowl haircut, yellow T-shirt.
Row 2: a 9-year-old Korean girl with two pigtails tied with red ribbons, pink hoodie.
Row 3: a 12-year-old Korean boy with short spiky hair and a backwards blue baseball cap, navy sports jacket.
Row 4: a Korean mother in her 30s, shoulder-length wavy brown hair, orange cardigan over a white top.

Style: flat 2D cartoon illustration for a children's educational game, clean simple shapes, thick consistent dark brown outlines (#4A2A18), minimal soft shading, warm cozy colors, Korean night street-food market mood. No text, no letters, no numbers, no logos, no watermark.
```

## 2. 손님 시트 B — c5~c8 (비율 3:4, 세로)

시트 A를 첨부하고 맨 앞에 `Same art style and same outline as the attached image.`를 붙여 주세요.

```
A character expression sheet in a grid of 3 columns and 4 rows (12 portraits), on a solid flat pure green (#00FF00) background with no shadows, no gradients, no grid lines, no borders.

Each ROW is one character. The three COLUMNS show that same character with three expressions:
- column 1: happy and eager — big smile, sparkling eyes, looking hungry
- column 2: neutral and a little bored — flat mouth, half-closed eyes
- column 3: annoyed and impatient — frown, puffed cheeks, small red anger mark near the head
Face, hair, clothes, size and position must stay identical across the three columns; only the expression changes.

Every portrait: facing the viewer, head and upper chest only, the bottom edge cut perfectly straight and horizontal at mid-chest, centered in its cell, with wide empty space between portraits. Portraits never touch or overlap. Nobody wears green.

Row 1: a Korean office worker father in his 40s, neat short black hair, round glasses, white shirt with a loosened red tie.
Row 2: a kind Korean grandmother, short curly permed gray hair, purple knitted vest, gentle wrinkles.
Row 3: a Korean grandfather, white mustache, brown flat cap, beige jacket.
Row 4: a Korean high-school student, long straight black hair in a high ponytail, navy school blazer with a sky-blue tie.

Style: flat 2D cartoon illustration for a children's educational game, clean simple shapes, thick consistent dark brown outlines (#4A2A18), minimal soft shading, warm cozy colors, Korean night street-food market mood. No text, no letters, no numbers, no logos, no watermark.
```

---

## 3. 가게 배경 — level 1~6 (비율 16:9, 가로)

아래 **틀**의 `[LEVEL]` 자리에 단계별 문장을 넣어 한 장씩 만듭니다.
게임에서는 가로로 긴 띠 모양으로 잘라 쓰므로 맨 위쪽은 잘립니다.

### 틀
```
A wide 16:9 game background illustration at night, seen from the customer's side of the counter: [LEVEL]

Composition rules:
- A plain wooden counter runs across the entire bottom 12% of the image as a flat horizontal strip, edge to edge.
- Directly behind the counter, the left quarter of the image is open and simple (a customer will be placed there later).
- The upper-right area is calm and uncluttered (a speech bubble will cover it).
- The most important decorations sit in the middle band of the image; the top 30% may be cropped, so keep only sky or roof there.
- No people, no animals. Any signboards or menu boards are completely blank.

Style: flat 2D cartoon illustration for a children's educational game, clean simple shapes, thick consistent dark brown outlines (#4A2A18), minimal soft shading, warm cozy colors, Korean night street-food market mood. No text, no letters, no numbers, no logos, no watermark.
```

### 단계별 `[LEVEL]` 문장

| 파일 | 단계 | `[LEVEL]`에 넣을 문장 |
|---|---|---|
| level-1 | 골목 노점 | `a tiny humble skewer cart in a narrow brick alley, a small beige canvas awning, a single warm bulb lantern, a small charcoal grill, dark navy sky with a few stars.` |
| level-2 | 포장마차 | `a cozy orange tarp pojangmacha tent on a street corner, a string of red paper lanterns, a few red plastic stools, steam rising from the grill.` |
| level-3 | 동네 꼬치집 | `a small neighborhood skewer shop front with a green-and-cream striped awning, wooden sliding glass doors glowing warmly, potted plants, string lights.` |
| level-4 | 소문난 맛집 | `a popular busy-looking skewer restaurant with a blue-and-white awning, many glowing lanterns, blank menu boards on the wall, warm light spilling onto the street.` |
| level-5 | 꼬치 명가 | `a traditional Korean hanok-style skewer house with curved dark roof tiles, red wooden pillars, rows of red lanterns, wooden lattice windows glowing.` |
| level-6 | 사전 꼬치의 달인 | `a grand festive hanok skewer palace with golden trims, a big blank golden signboard, many colorful lanterns, fireworks in the night sky, celebratory and magical.` |

---

## 보내 줄 때
- 손님 시트 2장, 배경 6장을 받는 대로 보내 주세요. 한꺼번에 보내지 않아도 됩니다.
- 파일 이름은 상관없고, 어느 그림이 몇 단계인지만 알려 주시면 됩니다.
