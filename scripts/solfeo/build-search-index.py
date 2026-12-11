"""Build the searchable lesson vocabulary from the current course manuals."""
import json
from pathlib import Path

root = Path(__file__).resolve().parents[2]
course = root / 'local-artifacts/solfeo-infantil-course'
translations = json.loads((root / 'lib/solfeo/book-en.json').read_text())

def labels(value):
    if isinstance(value, list):
        for item in value:
            yield from labels(item)
    elif isinstance(value, dict):
        for key, item in value.items():
            if key in ('title', 'text', 'caption', 'label', 'description') and isinstance(item, str):
                yield item
            elif key not in ('audio', 'svg', 'rows', 'events', 'notes'):
                yield from labels(item)

index = {}
for section in json.loads((course / 'structure.json').read_text())['sections']:
    for lesson in section['classes']:
        path = course / 'books' / (lesson['id'] + '.json')
        if path.exists():
            book = json.loads(path.read_text())
            pages = []
            for page in book.get('pages', []):
                lines = list(dict.fromkeys(labels(page)))
                title = page.get('title', '')
                pages.append(dict(es=[title, *lines], en=[translations.get(title, ''), *[translations[line] for line in lines if line in translations]]))
            index[lesson['id']] = pages
(root / 'lib/solfeo/course-search-index.json').write_text(json.dumps(index, separators=(',', ':'))+'\n')
