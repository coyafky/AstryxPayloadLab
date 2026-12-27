"""Local Argos inference for short CMS fields. No network access at inference time."""
import json
import sys
from pathlib import Path

import ctranslate2
import sentencepiece

root = Path.home() / '.local/share/AstryxPayloadLab/translate'
payload = json.load(sys.stdin)
src, dest = payload['from'], payload['to']
texts = payload['texts']


def translate(pair, fields):
    folder = root / pair
    tokenizer = sentencepiece.SentencePieceProcessor(model_file=str(folder / 'sentencepiece.model'))
    model = ctranslate2.Translator(str(folder / 'model'), device='cpu', intra_threads=2)
    chunks = []
    for i, field in enumerate(fields):
        for line in field.splitlines():
            tokens = tokenizer.encode(line, out_type=str)
            for offset in range(0, len(tokens), 200):
                chunks.append((i, tokens[offset:offset + 200]))
    predictions = model.translate_batch([tokens for _, tokens in chunks], beam_size=3,
                                         max_batch_size=8, max_decoding_length=480)
    results = [[] for _ in fields]
    for (index, _), prediction in zip(chunks, predictions):
        results[index].append(''.join(prediction.hypotheses[0]).replace('▁', ' ').strip())
    return ['\n'.join(lines) for lines in results]


if src != 'en':
    texts = translate(src + '_en', texts)
if dest != 'en':
    texts = translate('en_' + dest, texts)
print(json.dumps(texts))
