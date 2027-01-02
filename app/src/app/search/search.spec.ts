import { SearchEntry } from '../content/content.model';
import { fold, search, toIndex } from './search';

const page = (title: string, text: string): SearchEntry => ({ path: title, title, module: 'M', text });
const index = toIndex([
  page('Caché', 'Un ETag identifica la versión.'),
  page('Editar a la vez', 'La caché guarda copias. Con caché y ETag se evita pisar cambios.'),
  page('Streams', 'Agrupar y contar.'),
]);
const titles = (query: string) => search(index, query).map((result) => result.entry.title);

describe('search', () => {
  it('ignores case and accents, and puts the titles first', () => {
    expect(titles('cache')).toEqual(['Caché', 'Editar a la vez']);
    expect(titles('ETAG versión')).toEqual(['Caché']);
  });

  it('finds other endings of a long word', () => {
    expect(titles('agrupación')).toEqual(['Streams']);
    expect(search(index, 'agrupación')[0].snippet.match).toBe('Agrupar');
  });

  it('needs every word, and something to look for', () => {
    expect(titles('etag streams')).toEqual([]);
    expect(titles(' a ')).toEqual([]);
  });

  it('shows the match in its context, as it is written', () => {
    expect(search(index, 'version')[0].snippet).toEqual({ before: 'Un ETag identifica la ', match: 'versión', after: '.' });
  });

  it('folds without moving positions', () => {
    expect(fold('Ñandú 👍 ß')).toHaveLength('Ñandú 👍 ß'.length);
  });
});
