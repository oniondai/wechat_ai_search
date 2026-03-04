/**
 * 微信小程序 AI 搜索后端服务
 * 基于 Brave Search API 进行搜索
 * 
 * 使用方法:
 *   npm install
 *   npm start
 * 
 * 默认端口: 3000
 * 
 * 环境变量:
 *   BRAVE_API_KEY - Brave Search API Key (可选)
 *   PORT - 服务端口
 */

const express = require('express');
const cors = require('cors');

const app = express();
const PORT = process.env.PORT || 3000;

// 中间件
app.use(cors());
app.use(express.json());

// 健康检查
app.get('/', (req, res) => {
  res.json({ 
    status: 'ok', 
    message: 'AI Search API is running',
    source: 'Brave Search',
    endpoints: {
      search: '/api/search?q=关键词'
    }
  });
});

// 搜索 API
app.get('/api/search', async (req, res) => {
  const { q } = req.query;
  
  if (!q) {
    return res.status(400).json({ error: '请提供搜索关键词' });
  }

  try {
    const results = await searchWithBrave(q);
    res.json({
      success: true,
      keyword: q,
      results: results
    });
  } catch (error) {
    console.error('搜索错误:', error);
    res.status(500).json({ 
      error: '搜索失败',
      message: error.message 
    });
  }
});

/**
 * 使用 Brave Search API 搜索
 * API 文档: https://brave.com/search/api/
 */
async function searchWithBrave(query) {
  const results = [];
  const apiKey = process.env.BRAVE_API_KEY;
  
  // 使用官方 API (如果有 API key)
  if (apiKey) {
    const url = `https://api.search.brave.com/res/v1/web/search?q=${encodeURIComponent(query)}&count=15`;
    
    const response = await fetch(url, {
      headers: {
        'Accept': 'application/json',
        'X-Subscription-Token': apiKey,
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36'
      }
    });

    if (response.ok) {
      const data = await response.json();
      
      if (data.web && data.web.results) {
        return data.web.results.map((item, index) => ({
          id: index,
          title: item.title || '',
          url: item.url || '',
          domain: extractDomain(item.url || ''),
          snippet: item.description || item.snippet || ''
        }));
      }
    }
  }
  
  // 无 API key 时使用 Brave 首页搜索 (网页爬取)
  return searchBraveScrape(query);
}

/**
 * 爬取 Brave 搜索首页 (无需 API Key)
 */
async function searchBraveScrape(query) {
  const results = [];
  
  // 使用 Brave 搜索主页
  const url = `https://search.brave.com/search?q=${encodeURIComponent(query)}`;
  
  const response = await fetch(url, {
    headers: {
      'User-Agent': 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1',
      'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
      'Accept-Language': 'zh-CN,zh;q=0.9,en;q=0.8'
    }
  });

  if (!response.ok) {
    throw new Error(`HTTP error! status: ${response.status}`);
  }

  const html = await response.text();
  
  // 简单的 HTML 解析
  // Brave 搜索结果的特征
  const resultRegex = /<a[^>]+class="result[^"]*"[^>]+href="([^"]+)"[^>]*>[\s\S]*?<div[^>]*class="title"[^>]*>([\s\S]*?)<\/div>[\s\S]*?(?:<div[^>]*class="description"[^>]*>([\s\S]*?)<\/div>)?/g;
  
  let match;
  let id = 0;
  
  // 匹配结果
  const titleUrlRegex = /href="(https?:\/\/[^"]+)"[^>]*>[\s\S]*?<span[^>]*>([^<]+)<\/span>/g;
  const descRegex = /class="description[^"]*"[^>]*>([^<]+)</;
  
  // 提取链接和标题
  const linkTitleMatches = html.matchAll(/<a[^>]+class="[^"]*result[^"]*"[^>]+href="(https?:\/\/[^"]+)"[^>]*>[\s\S]*?<span[^>]*class="[^"]*title[^"]*"[^>]*>([^<]+)<\/span>/gi);
  
  for (const match of linkTitleMatches) {
    if (id >= 15) break;
    
    const url = match[1];
    const title = match[2].trim();
    
    // 提取描述 - 在 URL 后面找描述
    const urlPos = html.indexOf(url);
    const descMatch = html.substring(urlPos, urlPos + 500).match(/class="description[^"]*"[^>]*>([^<]+)</i);
    const snippet = descMatch ? descMatch[1].trim() : '';
    
    if (title && url) {
      results.push({
        id: id++,
        title: title,
        url: url,
        domain: extractDomain(url),
        snippet: snippet
      });
    }
  }
  
  // 如果解析失败，返回友好提示
  if (results.length === 0) {
    return [{
      id: 0,
      title: '搜索服务暂时不可用',
      url: '',
      domain: 'brave.com',
      snippet: '请稍后重试或配置 Brave Search API Key'
    }];
  }
  
  return results;
}

/**
 * 提取域名
 */
function extractDomain(url) {
  try {
    const match = url.match(/:\/\/([^/]+)/);
    if (match) {
      return match[1].replace('www.', '');
    }
    return url;
  } catch {
    return url;
  }
}

// 启动服务器
app.listen(PORT, () => {
  console.log(`🤖 AI Search API 服务已启动`);
  console.log(`   本地访问: http://localhost:${PORT}`);
  console.log(`   搜索接口: http://localhost:${PORT}/api/search?q=关键词`);
  console.log(`\n📝 微信小程序配置:`);
  console.log(`   在微信开发者工具中打开 "详情" -> "本地设置"`);
  console.log(`   勾选 "不校验合法域名、web-view（业务域名）、TLS 版本以及 HTTPS 证书"`);
  console.log(`\n💡 如需更多请求配额，可设置 BRAVE_API_KEY 环境变量`);
});