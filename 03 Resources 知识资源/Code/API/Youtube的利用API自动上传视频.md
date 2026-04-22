# 利用API自动上传视频
## 准备工作
Youtube API要求OAuth2.0验证。
1. 创建项目：前往[Google Cloud Console](https://console.cloud.google.com/)。
2. 启用API：搜索并启用Youtube Data API v3。
3. 配置OAuth同意屏幕，填写应用名称、邮箱等。
4. 创建凭据：
   - 点击左上角三横线，在弹出的页面中选择API和服务。
   - 右侧选择凭证页面，页面更新好，点击上部的“建立凭证”按钮。
   - 选择OAuth用户端ID，设置为电脑版应用。
   - 下载JSON。
## 上传
需要在打开的网页中验证。验证完毕后就可以了。
vpn问题，需要查看一下自己的Clash端口