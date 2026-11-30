"""Public review-board feed. No credentials or member profile data are used."""
import json
import time
import urllib.request
from datetime import datetime, timezone, timedelta
from http.server import BaseHTTPRequestHandler
from pathlib import Path

SOURCE = 'https://apis.naver.com/cafe-web/cafe-boardlist-api/v1/cafes/31547366/menus/20/articles?page=1&pageSize=50'
BOARD = 'https://cafe.naver.com/f-e/cafes/31547366/menus/20'
PINNED = [776, 773, 767, 248, 258]
_cache = None
_cache_time = 0


def normalize(payload):
    items = []
    for row in payload['result']['articleList']:
        item = row.get('item', {})
        if row.get('type') != 'ARTICLE' or item.get('menuId') != 20 or item.get('blindArticle'):
            continue
        article_id = int(item['articleId'])
        items.append({'id': article_id, 'title': str(item['subject']),
                      'excerpt': ' '.join(str(item.get('summary', '')).replace('\\n', ' ').split())[:160],
                      'url': f'https://cafe.naver.com/f-e/cafes/31547366/articles/{article_id}?menuid=20&referrerAllArticles=false',
                      'date': datetime.fromtimestamp(item['writeDateTimestamp'] / 1000, timezone(timedelta(hours=9))).strftime('%Y.%m.%d')})
    if not items:
        raise ValueError('Empty public review board')
    return items


def get_feed():
    global _cache, _cache_time
    if _cache and time.time() - _cache_time < 300:
        return _cache
    fallback = json.loads((Path(__file__).resolve().parents[1] / 'data/one-day-reviews.json').read_text())
    try:
        req = urllib.request.Request(SOURCE, headers={'Referer': 'https://cafe.naver.com/', 'User-Agent': 'Mozilla/5.0'})
        with urllib.request.urlopen(req, timeout=10) as response:
            items = normalize(json.load(response))
        # Keep the five requested reviews even after they leave the latest page.
        known = {i['id'] for i in items}
        items += [i for i in fallback['items'] if i['id'] in PINNED and i['id'] not in known]
        _cache = {'source': BOARD, 'pinned': PINNED, 'items': items, 'live': True}
        _cache_time = time.time()
        return _cache
    except (OSError, ValueError, KeyError, TypeError):
        return {**(_cache or fallback), 'live': False}


class handler(BaseHTTPRequestHandler):
    def do_GET(self):
        body = json.dumps(get_feed(), ensure_ascii=False).encode()
        self.send_response(200)
        self.send_header('Content-Type', 'application/json; charset=utf-8')
        self.send_header('Cache-Control', 'public, max-age=60, s-maxage=300')
        self.end_headers()
        self.wfile.write(body)
