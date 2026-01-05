from flask import Flask, render_template, request, jsonify
import feedparser
from datetime import datetime
import urllib.parse

app = Flask(__name__)

# RSSフィードのベースURL (Google News Search)
# hl=ja&gl=JP&ceid=JP:ja を付与して日本のニュースを優先
def get_rss_url(query):
    encoded_query = urllib.parse.quote(query)
    return f"https://news.google.com/rss/search?q={encoded_query}&hl=ja&gl=JP&ceid=JP:ja"

@app.route('/')
def index():
    return render_template('index.html')

@app.route('/api/news')
def get_news():
    query = request.args.get('q', 'Artificial Intelligence')
    rss_url = get_rss_url(query)
    
    feed = feedparser.parse(rss_url)
    
    news_items = []
    for entry in feed.entries:
        # 画像がある場合は取得（Google News RSSには通常画像が含まれないことが多いが、summaryにある場合がある）
        # 今回はシンプルにテキスト情報を中心に構成
        
        # 公開日のフォーマット調整 (Tue, 05 Jan 2026 ... -> 2026-01-05)
        published_parsed = entry.get('published_parsed')
        published_date = ""
        if published_parsed:
            published_date = datetime(*published_parsed[:6]).strftime('%Y-%m-%d %H:%M')
        else:
            published_date = entry.get('published', '')

        news_items.append({
            'title': entry.title,
            'link': entry.link,
            'summary': entry.summary, # NOTE: Google NewsのsummaryはHTMLを含む場合がある
            'source': entry.get('source', {}).get('title', 'Google News'),
            'published': published_date
        })
    
    return jsonify({
        'query': query,
        'count': len(news_items),
        'items': news_items
    })

if __name__ == '__main__':
    app.run(debug=True, port=5000)
