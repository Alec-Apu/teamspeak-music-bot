import { expect, it, vi } from 'vitest';
import { playlistReference as parse } from './playlist-reference.js';

it('keeps numeric IDs scoped to the selected provider', async () => {
  for (const platform of ['qq', 'netease']) {
    expect(await parse('4756780495', platform)).toEqual({ platform, id: '4756780495' });
  }
});
it('recognizes pasted playlists without taking track IDs', async () => {
  expect(await parse('分享 https://music.163.com/#/playlist?id=123&userid=42', 'qq')).toEqual({ platform: 'netease', id: '123' });
  expect(await parse('https://y.qq.com/n/ryqq/playlist/456', 'netease')).toEqual({ platform: 'qq', id: '456' });
  expect(await parse('https://music.163.com/song?id=123', 'qq')).toBeNull();
  expect(await parse('https://www.youtube.com/playlist?list=PLabc-1', 'qq')).toEqual({ platform: 'youtube', id: 'PLabc-1' });
});
it('converts Kugou specials only when collection metadata matches', async () => {
  const id = 'collection_1_1029965246_1154672_0';
  const read = async () => ({ html: JSON.stringify({global_collection_id: id}), location: undefined });
  expect(await parse('1154672', 'kugou', read)).toEqual({platform:'kugou', id});
  expect(await parse('https://www.kugou.com/yy/special/single/1154672.html', 'qq', read)).toEqual({platform:'kugou', id});
  expect(await parse('1154673', 'kugou', read)).toBeNull();
});
it('expands known short links and rejects unknown redirect destinations', async () => {
  const read = vi.fn(async () => ({html:'',location:'https://i.y.qq.com/n2/m/share/details/taoge.html?id=42'}));
  expect(await parse('https://c6.y.qq.com/base/fcgi-bin/u?__=abc', 'netease', read)).toEqual({platform:'qq',id:'42'});
  read.mockResolvedValue({html:'',location:'https://example.org/playlist/42'});
  expect(await parse('https://163cn.tv/abc', 'qq', read)).toBeNull();
  expect(read).toHaveBeenCalledTimes(2);
});
