# 步骤
###### 基础环境准备
1. 安装obsidian。
2. 创建空的库。建议名称与电脑端一致。
###### 安装Git插件
1. 开启插件权限。
2. 下载插件。
3. 进行身份认证——
   - 进入`obsidian git`插件设置。
   - 找到Authentication区域。
   - Username：输入Github用户名。
   - Password/Personal Access Token：粘贴生成的GithubPAT令牌。
###### 克隆远程仓库
1. 回到Obsidian，从屏幕顶部向下滑动唤起命令拨盘。
2. 输入并选择`Obsidian Git: Clone existing remote repo`
3. 输入仓库地址：格式：`https://github.com/你的用户名/仓库名.git`。
4. 确认并等待
5. 重启应用
###### 设置自动化同步
需要在手机查建立开启一下开关。
1. **Pull updates on** startup ：开启（每次打开App 自动同步云端最新修改，防止冲突）。
2. **Vault backup interval (minutes)**：建议设为`10`（每10 分钟自动上传一次）。
3. **Auto push**：开启（提交后自动推送到GitHub）。