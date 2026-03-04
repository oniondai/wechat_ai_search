# 微信小程序 AI 搜索

基于 DuckDuckGo 的搜索引擎微信小程序

## 功能特点

- 🔍 简洁高效的搜索体验
- 🔒 隐私保护（不追踪用户信息）
- ⚡ 快速响应，全球资讯
- 🎨 现代化的 UI 设计

## 项目结构

```
wechat_ai_search/
├── app.js                 # 小程序入口
├── app.json               # 全局配置
├── app.wxss               # 全局样式
├── project.config.json    # 项目配置
├── sitemap.json           # 网站地图配置
├── pages/
│   ├── index/             # 首页（搜索页面）
│   │   ├── index.js
│   │   ├── index.json
│   │   ├── index.wxml
│   │   └── index.wxss
│   └── webview/           # 网页浏览页面
│       ├── webview.js
│       ├── webview.json
│       └── webview.wxml
├── images/                # 图片资源（需自行添加）
└── backend/               # 后端服务
    ├── package.json
    └── server.js
```

## 快速开始

### 1. 安装微信开发者工具

下载并安装微信开发者工具：https://developers.weixin.qq.com/miniprogram/dev/devtools/download.html

### 2. 克隆项目

```bash
git clone git@github.com:oniondai/wechat_ai_search.git
cd wechat_ai_search
```

### 3. 安装后端依赖

```bash
cd backend
npm install
```

### 4. 启动后端服务

```bash
# 方式1: 直接运行
npm start

# 方式2: 后台运行
npm start &

# 服务默认在 http://localhost:3000 运行
```

### 5. 打开小程序

1. 打开微信开发者工具
2. 选择「导入项目」
3. 选择 `wechat_ai_search` 目录
4. 如果没有 AppID，可以点击「测试号」使用

### 6. 配置（重要）

#### 开发环境
在微信开发者工具中：
1. 点击「详情」
2. 选择「本地设置」
3. 勾选 ✅ **不校验合法域名、web-view（业务域名）、TLS 版本以及 HTTPS 证书**

#### 生产环境
需要在微信小程序后台配置「request 合法域名」：
1. 登录 https://mp.weixin.qq.com/
2. 选择「开发管理」→「开发设置」
3. 在「服务器域名」中添加你的后端服务域名

### 7. 修改 AppID

在 `project.config.json` 中替换为你的小程序 AppID：
```json
{
  "appid": "your-app-id-here"
}
```

## 配置云开发（可选）

如果想使用微信云开发替代自建后端：

1. 在微信开发者工具中点击「云开发」开通
2. 创建云环境
3. 在云函数目录创建 `search` 云函数
4. 修改 `pages/index/index.js` 中的搜索逻辑

## 预览效果

启动后端服务后，在微信开发者工具中预览即可看到：
- 简洁的搜索界面
- 搜索功能正常工作
- 点击结果可跳转到对应网页

## 常见问题

### Q: 搜索结果为空？
A: 检查后端服务是否启动，确保 `http://localhost:3000` 可访问

### Q: 页面显示空白？
A: 检查 images 目录是否有必要的图片资源

### Q: 无法打开外部链接？
A: 微信小程序默认不能直接打开外部 URL，需要使用 web-view 组件

## 技术栈

- 微信小程序原生开发
- Node.js + Express 后端
- Cheerio 网页解析
- DuckDuckGo 搜索 API

## License

MIT