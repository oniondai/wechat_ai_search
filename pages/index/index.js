// pages/index/index.js
const app = getApp()

// 后端 API 地址
// 开发环境: 使用本地服务
// 生产环境: 需要配置为你部署的服务器地址
const API_BASE = 'http://localhost:3000'

Page({
  data: {
    keyword: '',
    results: [],
    loading: false,
    hasSearched: false
  },

  // 输入监听
  onInput(e) {
    this.setData({
      keyword: e.detail.value
    })
  },

  // 清除输入
  onClear() {
    this.setData({
      keyword: '',
      results: [],
      hasSearched: false
    })
  },

  // 搜索
  onSearch() {
    const keyword = this.data.keyword.trim()
    if (!keyword) {
      wx.showToast({
        title: '请输入搜索内容',
        icon: 'none'
      })
      return
    }

    this.setData({ loading: true, results: [], hasSearched: true })

    // 调用搜索 API
    this.doSearch(keyword)
  },

  // 执行搜索
  doSearch(keyword) {
    const that = this
    
    // 优先使用本地后端服务
    wx.request({
      url: `${API_BASE}/api/search`,
      method: 'GET',
      data: { q: keyword },
      timeout: 15000,
      success: (res) => {
        if (res.data && res.data.success && res.data.results) {
          that.handleSearchResult(res.data)
        } else {
          that.setData({ loading: false })
          that.showError(res.data?.error || '搜索服务暂时不可用')
        }
      },
      fail: (err) => {
        console.error('搜索请求失败', err)
        that.setData({ loading: false })
        
        // 开发环境可能需要手动启动后端服务
        that.showError('请确保后端服务已启动 (npm start)')
      }
    })
  },

  // 处理搜索结果
  handleSearchResult(data) {
    if (!data || !data.results) {
      this.setData({ 
        results: [],
        loading: false 
      })
      return
    }

    const results = data.results.map((item, index) => ({
      id: index,
      title: item.title || '',
      url: item.url || '',
      domain: item.domain || this.extractDomain(item.url || ''),
      snippet: item.snippet || item.description || ''
    })).filter(item => item.title) // 过滤空标题

    this.setData({ 
      results: results,
      loading: false 
    })
    
    // 如果没有结果
    if (results.length === 0) {
      wx.showToast({
        title: '未找到相关结果',
        icon: 'none'
      })
    }
  },

  // 提取域名
  extractDomain(url) {
    try {
      if (!url) return ''
      const match = url.match(/:\/\/([^/]+)/)
      return match ? match[1].replace('www.', '') : url
    } catch {
      return url
    }
  },

  // 打开结果
  openResult(e) {
    const url = e.currentTarget.dataset.url
    if (url) {
      // 使用 web-view 打开外部链接
      wx.navigateTo({
        url: `/pages/webview/webview?url=${encodeURIComponent(url)}`
      })
    }
  },

  // 显示错误
  showError(msg) {
    wx.showToast({
      title: msg,
      icon: 'none',
      duration: 2000
    })
  },
  
  // 页面加载
  onLoad() {
    console.log('AI 搜索小程序已加载')
    console.log('后端地址:', API_BASE)
  }
})