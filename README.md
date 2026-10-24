# LangLearner

Generates graded reading material in any language at a chosen CEFR level (A1–C2),
with AI illustrations and native-speaker narration.

## Running it

```bash
cp .env.example .env.local   # add OPENAI_API_KEY
npm install
npm run dev                  # http://localhost:3000
```

## How it works

1. **Story** (`POST /api/story`): the text model returns structured JSON (see
   `StorySchema` in `src/lib/story.ts`): title, paragraphs with translation and
   romanisation, vocabulary, comprehension questions, and 1–3 English
   illustration prompts. The story is saved to disk and the browser is sent to
   `/stories/<id>`.
2. **Images** (`GET /api/stories/<id>/images/<n>`) are generated from the stored
   prompt the first time they're viewed, then served from disk.
3. **Audio** (`GET /api/stories/<id>/audio/<part>`, where part is `story`, `p<N>`
   or `v<N>`) is generated when the learner first presses play, then served from disk.
   Narration pace depends on level.
4. **Word lookups** (`GET /api/stories/<id>/lookup?p=<N>&w=<word>`): clicking any
   word in the story explains it as used in that paragraph, in the learner's
   native language. Uses the smallest, fastest model (`gpt-5.4-nano` /
   `claude-haiku-5-5`, overridable with `OPENAI_LOOKUP_MODEL` / `ANTHROPIC_LOOKUP_MODEL`)
   and is saved to disk, so each word is only looked up once.

`/stories` lists every saved story, newest first.

## Storage

Everything lives under `STORIES_DIR` (default `data/stories`, which is gitignored):

```
data/stories/<id>/story.json        request + generated story
data/stories/<id>/media/image-0.png
data/stories/<id>/media/audio-p0.mp3
data/stories/<id>/media/lookup-p0-<hash>.json
```

To delete a story, delete its directory.

## Swapping providers

Each modality has an interface in `src/lib/providers/types.ts`
(`TextProvider`, `ImageProvider`, `SpeechProvider`) and a registry in
`src/lib/providers/index.ts`. Pick a provider with `TEXT_PROVIDER`,
`IMAGE_PROVIDER` and `SPEECH_PROVIDER`.

| Modality | Available            | Default  |
|----------|----------------------|----------|
| Text     | `openai`, `anthropic`| `openai` |
| Image    | `openai`             | `openai` |
| Speech   | `openai`             | `openai` |

To add one (e.g. Gemini images or ElevenLabs voices): implement the interface
in a new file under `src/lib/providers/` and register it in `index.ts`.
