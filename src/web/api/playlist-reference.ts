import axios from 'axios';

type Ref = { platform: string; id: string };
const digits = /^[1-9]\d{0,19}$/;
const collection = /^collection_\d{1,4}_\d{1,20}_\d{1,20}_\d{1,20}$/;
const shortHosts = /^(?:163cn\.(?:tv|link)|c\d*\.y\.qq\.com|(?:t1|t|m3ws)\.kugou\.com)$/;

// Never fetch a pasted destination directly. Redirects must pass the same checks.
async function readShare(url: string) {
  const response = await axios.get<string>(url, {
    maxRedirects: 0, timeout: 6000, maxContentLength: 4_000_000,
    responseType: 'text', validateStatus: status => status >= 200 && status < 400,
  });
  return { location: response.headers.location as string | undefined, html: response.data };
}

export async function playlistReference(input: string, source: string, read = readShare): Promise<Ref | null> {
  const text = input.trim();
  if (!text || text.length > 2048) return null;
  if (collection.test(text)) return { platform: 'kugou', id: text };
  if (digits.test(text) && ['qq', 'netease'].includes(source)) return { platform: source, id: text };
  let special = digits.test(text) && source === 'kugou' ? text : '';
  let link = text.match(/https?:\/\/[^\s<>"「」【】，。！）)]+/i)?.[0];
  for (let hop = 0; link && hop < 3; hop++) {
    const url = new URL(link);
    if (url.username || url.password || url.port || !/^https?:$/.test(url.protocol)) return null;
    const host = url.hostname;
    const path = url.pathname;
    const params = url.searchParams;
    if (/^(?:[\w-]+\.)*music\.163\.com$/.test(host)) {
      const page = url.hash.startsWith('#/') ? new URL(url.hash.slice(1), url.origin) : url;
      const match = /^\/(?:m\/)?playlist(?:\/(\d+))?\/?$/.exec(page.pathname);
      const id = match?.[1] || page.searchParams.get('id') || '';
      return match && digits.test(id) ? { platform: 'netease', id } : null;
    }
    if (/^(?:[\w-]+\.)*y\.qq\.com$/.test(host) && /\/(playlist|taoge|playsquare)(?:[/.]|$)/i.test(path)) {
      const id = path.match(/\/(?:playlist|playsquare)\/(\d+)(?:[/.]|$)/)?.[1] || params.get('disstid') || params.get('id') || '';
      return digits.test(id) ? { platform: 'qq', id } : null;
    }
    if (/^(?:(?:www|music|m)\.youtube\.com|youtube\.com|youtu\.be)$/.test(host)) {
      const id = params.get('list') || '';
      return /^[\w-]{3,100}$/.test(id) ? { platform: 'youtube', id } : null;
    }
    if (host === 'kugou.com' || host.endsWith('.kugou.com')) {
      const key = params.get('global_collection_id') || params.get('gcid') || path.split('/').find(s => collection.test(s));
      if (key && collection.test(key)) return { platform: 'kugou', id: key };
      special = path.match(/\/(?:special\/single|plist\/list|special|playlist)\/(\d+)(?:[/.]|$)/)?.[1] || params.get('specialid') || '';
      if (digits.test(special)) break;
    }
    if (!shortHosts.test(host) || hop === 2) return null;
    url.protocol = 'https:';
    const { location } = await read(url.href);
    if (!location) return null;
    link = new URL(location, url).href;
  }
  if (!digits.test(special)) return null;
  const { html } = await read('https://www.kugou.com/yy/special/single/' + special + '.html');
  const id = html.match(/"global_collection_id"\s*:\s*"(collection_[\d_]+)"/)?.[1];
  return id && collection.test(id) && id.split('_')[3] === special ? { platform: 'kugou', id } : null;
}
