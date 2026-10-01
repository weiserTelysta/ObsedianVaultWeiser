# Linux安装笔记
终于是尝试在自己的电脑上安装一个Linux系统了，当然，在win系统即开即用的情况下，使用Linux的确有些多此一举，但是使用Linux肯定是每个人都曾经想过的事情，对于我来说，为何要使用Linux还得是服务器引入Linux大门以后，继而因为WSL的使用体验不佳，导致想要试一试完整版桌面端的Linux系统。
## 安装过程
### 系统选择
我所熟悉的Linux系统自然是Ubuntu，可以说从大学到WSL，我接触的比较多的都是它。但是我这一次选择的是Debian13。原因无他：
- Debian足够稳定。
- Ubuntu的占用较高，且Win化。
- Arch对于我这种第一次尝试本机部署Linux的人来说，可能过于折腾了。

而桌面我选择了KDE，应该对于萌新来说也是一个不错的选择。
### 启动盘搭建
由于我并不打算立刻开启Linux系统的安装，保留了win作为备份——事实证明，这的确是明智的——因此，在买了一个32GU盘之后，我选择了使用Ventoy将我的U盘制作为启动盘，既可以当作普通U盘使用，也可以作为同时有win11与Debian13的启动盘使用。

win11还算好找，Debian13的镜像最好安装自带KDE版本的，最小版本在后面下载的时候会慢到吐血。
### 系统安装
对于我的R9000P来说，进入Bios的方法是F2，选择系统的办法是F12，用得少的确一时间想不起来，手边有手机查询资料和AI才勉强磕磕绊绊地完成。

Bios选择USB启动以后，就是分别安装两个系统。为了保险起见，由于Linux我深知他启动完成之后，我是没有相关工具获取一些必备的软件的，因此我先安装了Windows。Win系统在安装的时候分配分区，一不小心会把另一个系统盘的Debian删掉，所以还是得小心，后面我在调盘的时候，重新安装了两个，不小心吃了这个亏。

Debian安装的时候，大部分情况应该不会遇到什么问题。镜像源一开始我是最小版本，因此选择的清华源下载，但是速度极慢，换成中科大、南大源一样不行，这是由于，安全源没被改动，他的基础资源更新是去安全源里面下载的。后面手动改了安全源后，才勉强通过，但是后面下载KDE的时候，有遇到了令人不忿的慢速，因此最好一开始就是下载自己想要的版本。Fn+alt+f2与alt+f5之间来回切换，属实是磨人。

这个基础资源更新以及后面的KDE，其实可以完全选择放弃下载，进入Linux系统以后再手动更改一些配置，然后改动源，不仅方便，而且快一些。同时，root的密码不设置，后面自己创建用户的时候直接就是管理员了，我认为，让自己的用户成为管理员，这应该是最快的方法。

后面，我使用Win大法换了一个系统镜像，虽然不支持选择镜像源，导致后面进入系统后得手动修改，但是整体的安装是快了不少。
## 必备软件
进入Linux系统之后，才发现有一些软件应该是提前准备好的，因此想记下来提醒以后的自己：
- Clash：Firefox的能力终究有限，一些必要的东西还是需要Clash的帮助。
- Obsidian：由于是需要Github下载，Linux版本最好是自己保留一个。
- Chrome：生态和密码绑定，这是必须的。
- Bitwarden：SSH密钥保存的的工具，我的SSH密钥保存在里面，虽然启动设置麻烦一些，但是这个也是有必要的。
- thunderbird：我试了mailspring，最终认为thunderbird更加优秀！
- VSCODE：无他，必备。
- Readest：电子书阅读软件。

此外，还有一些基础的软件：
- 输入法：Debian不支持中文输入法，需要自己配置一个。
- 壁纸：我选择Smart Video Wallpaper Reborn作为动态壁纸的插件。
- 桌面栏全透明：Panel Colorizer把桌面栏设置为全透明。
## Nivida的斗争
需要安装Nivida的一些必备的驱动以及依赖，这一过程还需要反复reboot以及寻找缺失了哪些东西。独显模式一开始完全黑屏无法使用，还得是核显救命勉强走了下去。但是一旦配置好了以后，Linux整体的操作体验就好多了，毕竟60帧+低色准给人一种玩虚拟机的迟滞感，具备显卡的加持，使用起来才算体现现代化和高性能电脑硬件的水平。

不过Reboot似乎无法解决所有问题，在配置完成之后，我的165帧无法启动，完全黑屏，60帧出现频闪，本来我都打算放弃了，但是在启动win系统之后回到Linux系统，一切都变好了起来。配置正确之后，大部分事情还算顺风顺水。赞美机魂。
### 确认系统识别
```
lspci | grep -Ei 'VGA|3D|Display'
```
安装内核头文件和 NVIDIA 驱动
```
sudo apt install linux-headers-amd64
sudo apt install nvidia-driver
sudo reboot
```
无法安装可能需要检查一下安装源`/etc/apt/sources.list`，我遇到的情况是只有main。NVIDIA 官方闭源驱动 `nvidia-driver` 不属于 `main`
Debian 把仓库大致分成：
- `main`：符合 Debian 自由软件规范的软件，绝大部分基础系统都在这里。
- `contrib`：软件本身是自由软件，但可能依赖 `non-free` 中的东西。
- `non-free`：不完全符合 Debian 自由软件规范的软件，**NVIDIA 闭源驱动就在这里**。
- `non-free-firmware`：显卡、Wi-Fi、蓝牙等硬件所需的非自由固件。
```
cat /etc/apt/sources.list
```
从
```
deb http://mirror.nju.edu.cn/debian/ trixie main
deb-src http://mirror.nju.edu.cn/debian/ trixie main

deb http://security.debian.org/debian-security trixie-security main
deb-src http://security.debian.org/debian-security trixie-security main

deb http://mirror.nju.edu.cn/debian/ trixie-updates main
deb-src http://mirror.nju.edu.cn/debian/ trixie-updates main
```
增加到
```
deb http://mirror.nju.edu.cn/debian/ trixie main contrib non-free non-free-firmware
deb-src http://mirror.nju.edu.cn/debian/ trixie main contrib non-free non-free-firmware

deb http://security.debian.org/debian-security trixie-security main contrib non-free non-free-firmware
deb-src http://security.debian.org/debian-security trixie-security main contrib non-free non-free-firmware

deb http://mirror.nju.edu.cn/debian/ trixie-updates main contrib non-free non-free-firmware
deb-src http://mirror.nju.edu.cn/debian/ trixie-updates main contrib non-free non-free-firmware
```
Ctrl + O
回车
Ctrl + X
然后再
```
sudo apt update
```
完成接下来的下载。
## 基本操作
### 更新系统
```
sudo apt update
sudo apt upgrade
```
### 安装中文
```
sudo apt update
sudo apt install --install-recommends fcitx5 fcitx5-chinese-addons kde-config-fcitx5 im-config
```
安装中文字体以及必要的字库。
```
sudo apt install \
  fonts-noto-core \
  fonts-noto-cjk \
  fonts-noto-cjk-extra \
  fonts-noto-color-emoji \
  fonts-inter \
  fonts-jetbrains-mono \
  fonts-firacode \
  fonts-lxgw-wenkai
```
运行
```
im-config
```
找到`Pinyin`进行选择。
我当时设置好了以后还是不行，后面才发现，我其实有：
```
keyboard-us
pinyin
keyboard-cn-altgr-pinyin
```
实际上选择了keyboard-cn-altgr-pinyin而不是pinyin，这个是遭遇了好几次的小bug。
### **安装必要环境**
```
sudo apt update
sudo apt install curl
// nvm
curl -o- https://raw.githubusercontent.com/nvm-sh/nvm/v0.40.3/install.sh | bash
nvm --version
// node
nvm install 24
nvm use 24
node -v
npm -v
// codex
npm install -g @openai/codex@latest
// flatpak
sudo apt install \
    flatpak \
    plasma-discover-backend-flatpak \
    kde-config-flatpak
flatpak remote-add --if-not-exists \
    flathub \
    https://dl.flathub.org/repo/flathub.flatpakrepo
// Readest
flatpak install flathub com.bilingify.readest
// thunderbird
sudo apt install thunderbird
# python
sudo apt install python3 python3-pip python3-venv 
python-is-python3
```
## 遇到的其他小Bug
### HDR页面泛白
亮度开太高了，当然，日常使用还是别开HDR了。笔记本的屏幕做不到那么好。
### 自动重启
放弃了13.7转而使用13.6版本的镜像，目前位置，毫无问题。
### VSCODE登陆自循环
VSCODE使用Github登陆的时候流程如下：
VS Code 发起登录
→ 浏览器打开 GitHub
→ GitHub 完成授权
→ 浏览器通过 vscode:// 链接把结果交回 VS Code

但是弹出选择用于打开 `vscode` 的应用程序的时候，无法正确使用VSCODE。这看起来是由于缺少必要的工具以及依赖导致的。

系统没有正确设置 `vscode://` 链接的默认处理程序。GitHub 授权结束后需要通过这种链接唤起 VS Code，但 KDE 不知道应当由哪个程序处理，因此登录回调没有回到原来的 VS Code。

解决方法如下：
检查 VS Code 和协议文件：
```
command -v code

ls -l /usr/share/applications/code-url-handler.desktop

grep -E '^(Name|Exec|Type|MimeType)=' \
/usr/share/applications/code-url-handler.desktop
```
改用 `gio`，将 `vscode://` 链接指定给 VS Code 的 URL 处理程序：
```
gio mime x-scheme-handler/vscode
```
之后完全关闭并重新打开 VS Code，再进行一次 GitHub 登录。浏览器完成授权后，就能通过 `vscode://` 链接把登录结果交还给 VS Code。
### Bitwarden每次SSH提交询问
是由于设置中，APP设置中启动SSH代理的时候提示授权设置了每次导致的。
#### Bitwarden设置好了以后依然无法认证身份
可能是由于下载源不同，导致我们的路径存在问题，重新这是一下export可能会好很多。Bitwarden 是 **Flatpak** 或 **Snap** 安装的，socket 路径不一样：
可以先查看具体使用的方法。
```
flatpak list | grep -i bitwarden
```
随后根据需要进行。
```
# 普通 .deb / AppImage 等
export SSH_AUTH_SOCK="$HOME/.bitwarden-ssh-agent.sock"

# Flatpak
export SSH_AUTH_SOCK="$HOME/.var/app/com.bitwarden.desktop/data/.bitwarden-ssh-agent.sock"

# Snap
export SSH_AUTH_SOCK="$HOME/snap/bitwarden/current/.bitwarden-ssh-agent.sock"
```
此外，如果使用Flatapk,可以将路径永久写入Bash：
```
echo 'export SSH_AUTH_SOCK="$HOME/.var/app/com.bitwarden.desktop/data/.bitwarden-ssh-agent.sock"' >> ~/.bashrc
source ~/.bashrc
```
因为遭遇到了不同的软件似乎无法统一读取ssh的情况，推荐将`SSH_AUTH_SOCK` 设置为整个 Plasma Session 的环境变量。
原因是因为：仅将 `SSH_AUTH_SOCK` 写入 `~/.bashrc` 时，Bash 终端可以正常使用 Bitwarden SSH Agent，但从 KDE 应用菜单启动的 Obsidian、VS Code 等 GUI 应用不一定会读取 `~/.bashrc`
```
# 创建变量
mkdir -p ~/.config/plasma-workspace/env
nano ~/.config/plasma-workspace/env/bitwarden-ssh-agent.sh
# 写入
export SSH_AUTH_SOCK="$HOME/.var/app/com.bitwarden.desktop/data/.bitwarden-ssh-agent.sock"
# 重启
sudo reboot
```
重启之后再次检查：
```
echo "$SSH_AUTH_SOCK"
ssh-add -L
ssh -T git@github.com
```
如果均正常，则说明 Bitwarden SSH Agent 已经进入 KDE 桌面会话。
### Readest的flatapk无法安装
没有为flathub添加必备的源导致的。
```
sudo flatpak remote-add --if-not-exists flathub \
https://flathub.org/repo/flathub.flatpakrepo
```
当然，建议直接换一个中科大的源。

至于之后为什么安装好以后找不到Readest，答案是，需要重启。
### Wallpaper Engine
壁纸引擎试过了，没有一个比较好的解决方案。目前大部分的方式都是使用一些插件运行wallpaper engine,但是实际上是会出现较多较麻烦的Bug,建议还是算了。
## GRUB美化
制作脚本
```bash
nano ~/setup-grub-theme.sh
```
写入
```bash
#!/usr/bin/env bash

set -euo pipefail

# ============================================================
# Configuration
# ============================================================

REPO_URL="https://github.com/catppuccin/grub.git"

THEME_NAME="catppuccin-mocha-grub-theme"
THEME_ROOT="/usr/share/grub/themes"
THEME_DIR="$THEME_ROOT/$THEME_NAME"

GRUB_CONFIG="/etc/default/grub"
GRUB_CFG="/boot/grub/grub.cfg"

UPDATE_GRUB="/usr/sbin/update-grub"

TIMESTAMP="$(date +%Y%m%d-%H%M%S)"
BACKUP="/etc/default/grub.bak.$TIMESTAMP"

echo "========================================"
echo " Catppuccin Mocha GRUB Setup"
echo "========================================"
echo

# ============================================================
# Check dependencies
# ============================================================

if ! command -v git >/dev/null 2>&1; then
    echo "ERROR: git is not installed."
    exit 1
fi

if [[ ! -x "$UPDATE_GRUB" ]]; then
    echo "ERROR: $UPDATE_GRUB not found."
    exit 1
fi

if [[ ! -f "$GRUB_CONFIG" ]]; then
    echo "ERROR: $GRUB_CONFIG not found."
    exit 1
fi

# ============================================================
# Backup
# ============================================================

echo "==> Backing up GRUB configuration"

sudo cp "$GRUB_CONFIG" "$BACKUP"

echo "Backup:"
echo "  $BACKUP"

# ============================================================
# Download official Catppuccin GRUB
# ============================================================

TMP_DIR="$(mktemp -d)"
trap 'rm -rf "$TMP_DIR"' EXIT

echo
echo "==> Downloading official Catppuccin GRUB"

git clone --depth=1 \
    "$REPO_URL" \
    "$TMP_DIR/catppuccin-grub"

SOURCE_THEME="$TMP_DIR/catppuccin-grub/src/$THEME_NAME"

if [[ ! -f "$SOURCE_THEME/theme.txt" ]]; then
    echo "ERROR: Catppuccin Mocha theme.txt not found."
    exit 1
fi

# ============================================================
# Install theme
# ============================================================

echo
echo "==> Installing Catppuccin Mocha"

sudo mkdir -p "$THEME_ROOT"

sudo rm -rf "$THEME_DIR"

sudo cp -a \
    "$SOURCE_THEME" \
    "$THEME_DIR"

if [[ ! -f "$THEME_DIR/theme.txt" ]]; then
    echo "ERROR: Theme installation failed."
    exit 1
fi

# ============================================================
# Helper
# ============================================================

set_grub_option() {
    local key="$1"
    local value="$2"

    if grep -qE "^[#[:space:]]*${key}=" "$GRUB_CONFIG"; then
        sudo sed -i \
            "s|^[#[:space:]]*${key}=.*|${key}=${value}|" \
            "$GRUB_CONFIG"
    else
        echo "${key}=${value}" \
            | sudo tee -a "$GRUB_CONFIG" >/dev/null
    fi
}

# ============================================================
# Configure GRUB
# ============================================================

echo
echo "==> Configuring GRUB"

set_grub_option \
    "GRUB_THEME" \
    "\"$THEME_DIR/theme.txt\""

set_grub_option \
    "GRUB_TIMEOUT_STYLE" \
    "menu"

# 4K 屏上让 GRUB 使用 1080p，字体会更舒服
set_grub_option \
    "GRUB_GFXMODE" \
    "auto"

# 双系统允许 os-prober
set_grub_option \
    "GRUB_DISABLE_OS_PROBER" \
    "false"

# console 输出会阻止图形主题生效
sudo sed -Ei \
    's|^[[:space:]]*GRUB_TERMINAL_OUTPUT=.*|# GRUB_TERMINAL_OUTPUT="console"|' \
    "$GRUB_CONFIG"

# ============================================================
# Generate grub.cfg
# ============================================================

echo
echo "==> Updating GRUB"

sudo "$UPDATE_GRUB"

# ============================================================
# Verify
# ============================================================

echo
echo "==> Verifying Catppuccin theme"

if ! sudo grep -q \
    "catppuccin-mocha-grub-theme/theme.txt" \
    "$GRUB_CFG"; then

    echo "ERROR:"
    echo "  Catppuccin theme was not written to:"
    echo "  $GRUB_CFG"
    exit 1
fi

echo
echo "========================================"
echo " Catppuccin Mocha GRUB setup complete"
echo "========================================"
echo

echo "Theme:"
grep '^GRUB_THEME=' "$GRUB_CONFIG"

echo
echo "Resolution:"
grep '^GRUB_GFXMODE=' "$GRUB_CONFIG"

echo
echo "Generated grub.cfg:"
sudo grep -n \
    "catppuccin-mocha-grub-theme" \
    "$GRUB_CFG" \
    | head -5

echo
echo "Backup:"
echo "  $BACKUP"

echo
echo "Do NOT reboot yet."
echo "Run setup-plymouth.sh next."
```
赋予权限并执行
```bash
chmod +x ~/setup-grub-theme.sh
bash -n ~/setup-grub-theme.sh
~/setup-grub-theme.sh
```
### Grub-plymouth的优化
GRUB 后会出现 Debian 默认蓝色启动界面，因此安装 KDE Breeze Plymouth，并自动配置 `quiet splash`。
```
nano ~/setup-plymouth.sh
```
写入：
```bash
#!/usr/bin/env bash

set -euo pipefail

# ============================================================
# Configuration
# ============================================================

GRUB_CONFIG="/etc/default/grub"
GRUB_CFG="/boot/grub/grub.cfg"

GRUB_LINUX_SCRIPT="/etc/grub.d/10_linux"
DEBIAN_THEME_SCRIPT="/etc/grub.d/05_debian_theme"

UPDATE_GRUB="/usr/sbin/update-grub"
PLYMOUTH_CMD="/usr/sbin/plymouth-set-default-theme"

THEME="catppuccin-mocha"

REPO_URL="https://github.com/catppuccin/plymouth.git"

PLYMOUTH_THEME_ROOT="/usr/share/plymouth/themes"
THEME_DIR="$PLYMOUTH_THEME_ROOT/$THEME"

TIMESTAMP="$(date +%Y%m%d-%H%M%S)"

GRUB_BACKUP="/etc/default/grub.bak.$TIMESTAMP"
GRUB_LINUX_BACKUP="/etc/grub.d/10_linux.bak.$TIMESTAMP"

echo "========================================"
echo " Catppuccin Mocha Boot Setup"
echo "========================================"
echo

# ============================================================
# Install dependencies
# ============================================================

echo "==> Installing Plymouth packages"

sudo apt update

sudo apt install -y \
    plymouth \
    plymouth-themes \
    kde-config-plymouth \
    git

# ============================================================
# Check tools
# ============================================================

if [[ ! -x "$PLYMOUTH_CMD" ]]; then
    echo "ERROR: $PLYMOUTH_CMD not found."
    exit 1
fi

if [[ ! -x "$UPDATE_GRUB" ]]; then
    echo "ERROR: $UPDATE_GRUB not found."
    exit 1
fi

if [[ ! -f "$GRUB_CONFIG" ]]; then
    echo "ERROR: $GRUB_CONFIG not found."
    exit 1
fi

if [[ ! -f "$GRUB_LINUX_SCRIPT" ]]; then
    echo "ERROR: $GRUB_LINUX_SCRIPT not found."
    exit 1
fi

# ============================================================
# Backup
# ============================================================

echo
echo "==> Backing up boot configuration"

sudo cp \
    "$GRUB_CONFIG" \
    "$GRUB_BACKUP"

sudo cp \
    "$GRUB_LINUX_SCRIPT" \
    "$GRUB_LINUX_BACKUP"

echo "GRUB backup:"
echo "  $GRUB_BACKUP"

echo "10_linux backup:"
echo "  $GRUB_LINUX_BACKUP"

# ============================================================
# Download official Catppuccin Plymouth
# ============================================================

TMP_DIR="$(mktemp -d)"
trap 'rm -rf "$TMP_DIR"' EXIT

echo
echo "==> Downloading Catppuccin Plymouth"

git clone --depth=1 \
    "$REPO_URL" \
    "$TMP_DIR/catppuccin-plymouth"

SOURCE_THEME="$TMP_DIR/catppuccin-plymouth/themes/$THEME"

if [[ ! -f "$SOURCE_THEME/$THEME.plymouth" ]]; then
    echo "ERROR: Catppuccin Mocha Plymouth theme not found."
    exit 1
fi

# ============================================================
# Install Plymouth theme
# ============================================================

echo
echo "==> Installing $THEME"

sudo mkdir -p "$PLYMOUTH_THEME_ROOT"

sudo rm -rf "$THEME_DIR"

sudo cp -a \
    "$SOURCE_THEME" \
    "$THEME_DIR"

# ============================================================
# Activate Plymouth theme
# ============================================================

echo
echo "==> Activating Plymouth theme"

sudo "$PLYMOUTH_CMD" -R "$THEME"

CURRENT_THEME="$(sudo "$PLYMOUTH_CMD")"

if [[ "$CURRENT_THEME" != "$THEME" ]]; then
    echo "ERROR: Plymouth theme activation failed."
    exit 1
fi

# ============================================================
# Enable quiet + splash
# Preserve NVIDIA and other existing kernel parameters
# ============================================================

echo
echo "==> Enabling quiet splash"

CURRENT_LINE="$(
    grep '^GRUB_CMDLINE_LINUX_DEFAULT=' \
        "$GRUB_CONFIG" \
        || true
)"

if [[ -z "$CURRENT_LINE" ]]; then

    echo \
        'GRUB_CMDLINE_LINUX_DEFAULT="quiet splash"' \
        | sudo tee -a "$GRUB_CONFIG" >/dev/null

else

    CURRENT_ARGS="${CURRENT_LINE#GRUB_CMDLINE_LINUX_DEFAULT=\"}"
    CURRENT_ARGS="${CURRENT_ARGS%\"}"

    if [[ " $CURRENT_ARGS " != *" quiet "* ]]; then
        CURRENT_ARGS="$CURRENT_ARGS quiet"
    fi

    if [[ " $CURRENT_ARGS " != *" splash "* ]]; then
        CURRENT_ARGS="$CURRENT_ARGS splash"
    fi

    CURRENT_ARGS="$(echo "$CURRENT_ARGS" | xargs)"

    sudo sed -i \
        "s|^GRUB_CMDLINE_LINUX_DEFAULT=.*|GRUB_CMDLINE_LINUX_DEFAULT=\"$CURRENT_ARGS\"|" \
        "$GRUB_CONFIG"

fi

# ============================================================
# Disable Debian blue GRUB background
# ============================================================

echo
echo "==> Disabling Debian GRUB background"

if [[ -e "$DEBIAN_THEME_SCRIPT" ]]; then

    if [[ -x "$DEBIAN_THEME_SCRIPT" ]]; then
        sudo chmod -x "$DEBIAN_THEME_SCRIPT"
        echo "Disabled:"
        echo "  $DEBIAN_THEME_SCRIPT"
    else
        echo "Already disabled:"
        echo "  $DEBIAN_THEME_SCRIPT"
    fi

fi

# ============================================================
# Hide:
#   Loading Linux ...
#   Loading initial ramdisk ...
# ============================================================

echo
echo "==> Enabling GRUB quiet boot"

sudo sed -Ei \
    's/^quiet_boot=.*/quiet_boot=1/' \
    "$GRUB_LINUX_SCRIPT"

echo "==> Removing GRUB loading messages"

sudo sed -i \
    's/if \[ x"\$quiet_boot" = x0 \] || \[ x"\$type" != xsimple \]; then/if [ x"$quiet_boot" = x0 ]; then/g' \
    "$GRUB_LINUX_SCRIPT"

# ============================================================
# Update GRUB
# ============================================================

echo
echo "==> Updating GRUB"

sudo "$UPDATE_GRUB"

# ============================================================
# Verify
# ============================================================

echo
echo "==> Verifying boot configuration"

CURRENT_THEME="$(sudo "$PLYMOUTH_CMD")"

echo
echo "Plymouth:"
echo "  $CURRENT_THEME"

echo
echo "Kernel parameters:"
grep '^GRUB_CMDLINE_LINUX_DEFAULT=' \
    "$GRUB_CONFIG"

echo
echo "GRUB quiet boot:"
grep '^quiet_boot=' \
    "$GRUB_LINUX_SCRIPT" \
    || true

echo
echo "Checking generated grub.cfg..."

if sudo grep -qE \
    'Loading Linux|Loading initial ramdisk' \
    "$GRUB_CFG"; then

    echo
    echo "WARNING:"
    echo "  Loading messages still exist in grub.cfg."
    echo "  Check /etc/grub.d/10_linux before rebooting."

else

    echo "OK:"
    echo "  Loading Linux messages are gone."

fi

echo
echo "========================================"
echo " Boot setup complete"
echo "========================================"
echo

echo "Expected boot sequence:"
echo
echo "  Catppuccin Mocha GRUB"
echo "          ↓"
echo "  Catppuccin Mocha Plymouth"
echo "          ↓"
echo "  SDDM"
echo "          ↓"
echo "  Kuro KDE Splash"
echo "          ↓"
echo "  Plasma"
echo

echo "Reboot:"
echo "  sudo reboot"
```
执行
```
chmod +x ~/setup-plymouth.sh
bash -n ~/setup-plymouth.sh
~/setup-plymouth.sh
```
## Vscode配置
### 主题
我个人推荐的主题主要有两个，一个是Catppuccin，另一个则是Rosé Pine。
### 全局配置
```
{
    "editor.fontSize": 15,
    "editor.tabSize": 4,
    "editor.insertSpaces": true,
    "editor.formatOnSave": true,
    "editor.renderWhitespace": "selection",
    "editor.bracketPairColorization.enabled": true,

    "files.encoding": "utf8",
    "files.autoGuessEncoding": true,
    "files.trimTrailingWhitespace": true,
    "files.insertFinalNewline": true,

    "terminal.integrated.defaultProfile.linux": "bash",

    "git.autofetch": true,
    "git.confirmSync": false,

    "workbench.startupEditor": "none"
}
```
### 安装插件
```
nano ~/setup-vscode.sh
```
配置插件
```
#!/usr/bin/env bash

set -euo pipefail

# ============================================================
# VS Code Profile Setup
# Profiles:
#   Default
#   C
#   Rust
#   Python
#   Frontend
# ============================================================


# ------------------------------------------------------------
# Named Profiles
# Default is special and must NOT be created with --profile.
# ------------------------------------------------------------

PROFILES=(
    "C"
    "Rust"
    "Python"
    "Frontend"
)


# ------------------------------------------------------------
# Common extensions
# Installed into Default and every named Profile.
# ------------------------------------------------------------

COMMON_EXTENSIONS=(
    # Theme + icons
    "Catppuccin.catppuccin-vsc-pack"

    # AI / Agent
    "openai.chatgpt"

    # Git
    "eamodio.gitlens"

    # Diagnostics
    "usernamehw.errorlens"

    # Project formatting rules
    "EditorConfig.EditorConfig"

    # Markdown linting
    "DavidAnson.vscode-markdownlint"

    # Config files
    "redhat.vscode-yaml"

    # Shell scripts
    "timonwong.shellcheck"
)


# ------------------------------------------------------------
# Default
# General-purpose / Markdown / Git workspace
# ------------------------------------------------------------

DEFAULT_EXTENSIONS=(
    "yzhang.markdown-all-in-one"
    "Gruntfuggly.todo-tree"
    "GitHub.vscode-pull-request-github"
    "TheQtCompany.qt-qml"
    "redhat.vscode-xml"
)


# ------------------------------------------------------------
# C / C++
# ------------------------------------------------------------

C_EXTENSIONS=(
    "ms-vscode.cpptools"
    "ms-vscode.cmake-tools"
)


# ------------------------------------------------------------
# Rust
# ------------------------------------------------------------

RUST_EXTENSIONS=(
    "rust-lang.rust-analyzer"
    "vadimcn.vscode-lldb"
    "tamasfe.even-better-toml"
)


# ------------------------------------------------------------
# Python
# ------------------------------------------------------------

PYTHON_EXTENSIONS=(
    "ms-python.python"
    "ms-python.vscode-pylance"
    "charliermarsh.ruff"
)


# ------------------------------------------------------------
# Frontend
# ------------------------------------------------------------

FRONTEND_EXTENSIONS=(
    "astro-build.astro-vscode"
    "dbaeumer.vscode-eslint"
    "esbenp.prettier-vscode"
)


# ============================================================
# Functions
# ============================================================

check_code() {
    if ! command -v code >/dev/null 2>&1; then
        echo
        echo "ERROR: 'code' command not found."
        echo "Make sure Visual Studio Code is installed and code is in PATH."
        exit 1
    fi
}


profile_exists() {
    local profile="$1"

    code \
        --profile "$profile" \
        --list-extensions \
        >/dev/null 2>&1
}


create_profile() {
    local profile="$1"

    if profile_exists "$profile"; then
        echo "Profile already exists: $profile"
        return
    fi

    echo
    echo "Creating VS Code profile: $profile"

    # Opening a non-existent profile makes VS Code create it.
    code \
        --new-window \
        --profile "$profile" \
        >/dev/null 2>&1 &

    # Wait until VS Code has finished registering the profile.
    for _ in {1..40}; do
        sleep 0.5

        if profile_exists "$profile"; then
            echo "Profile ready: $profile"
            return
        fi
    done

    echo
    echo "ERROR: Profile '$profile' was not created successfully."
    echo "Open it manually once:"
    echo
    echo "    code --profile \"$profile\""
    echo
    exit 1
}


install_default_extension() {
    local extension="$1"

    echo "  Default -> $extension"

    code \
        --install-extension "$extension" \
        --force
}


install_profile_extension() {
    local profile="$1"
    local extension="$2"

    echo "  $profile -> $extension"

    code \
        --profile "$profile" \
        --install-extension "$extension" \
        --force
}


install_common_default() {
    echo
    echo "========================================"
    echo " Installing Common extensions: Default"
    echo "========================================"

    for extension in "${COMMON_EXTENSIONS[@]}"; do
        install_default_extension "$extension"
    done
}


install_common_profile() {
    local profile="$1"

    echo
    echo "========================================"
    echo " Installing Common extensions: $profile"
    echo "========================================"

    for extension in "${COMMON_EXTENSIONS[@]}"; do
        install_profile_extension "$profile" "$extension"
    done
}


install_extensions() {
    local profile="$1"
    shift

    echo
    echo "========================================"
    echo " Installing Profile extensions: $profile"
    echo "========================================"

    for extension in "$@"; do

        if [[ "$profile" == "Default" ]]; then
            install_default_extension "$extension"
        else
            install_profile_extension "$profile" "$extension"
        fi

    done
}


show_profile() {
    local profile="$1"

    echo
    echo "========================================"
    echo " $profile"
    echo "========================================"

    if [[ "$profile" == "Default" ]]; then
        code --list-extensions
    else
        code --profile "$profile" --list-extensions
    fi
}


# ============================================================
# Main
# ============================================================

check_code

echo
echo "VS Code version:"
code --version | head -n 1


# ------------------------------------------------------------
# Create Profiles
# ------------------------------------------------------------

for profile in "${PROFILES[@]}"; do
    create_profile "$profile"
done


# ------------------------------------------------------------
# Default
# ------------------------------------------------------------

install_common_default

install_extensions \
    "Default" \
    "${DEFAULT_EXTENSIONS[@]}"


# ------------------------------------------------------------
# C
# ------------------------------------------------------------

install_common_profile "C"

install_extensions \
    "C" \
    "${C_EXTENSIONS[@]}"


# ------------------------------------------------------------
# Rust
# ------------------------------------------------------------

install_common_profile "Rust"

install_extensions \
    "Rust" \
    "${RUST_EXTENSIONS[@]}"


# ------------------------------------------------------------
# Python
# ------------------------------------------------------------

install_common_profile "Python"

install_extensions \
    "Python" \
    "${PYTHON_EXTENSIONS[@]}"


# ------------------------------------------------------------
# Frontend
# ------------------------------------------------------------

install_common_profile "Frontend"

install_extensions \
    "Frontend" \
    "${FRONTEND_EXTENSIONS[@]}"


# ------------------------------------------------------------
# Result
# ------------------------------------------------------------

show_profile "Default"
show_profile "C"
show_profile "Rust"
show_profile "Python"
show_profile "Frontend"


echo
echo "========================================"
echo " VS Code setup complete"
echo "========================================"
echo
echo "Launch examples:"
echo
echo '  code .'
echo '  code . --profile "C"'
echo '  code . --profile "Rust"'
echo '  code . --profile "Python"'
echo '  code . --profile "Frontend"'
echo
```
赋予权限并执行
```
chmod +x ~/setup-vscode.sh
~/setup-vscode.sh
```