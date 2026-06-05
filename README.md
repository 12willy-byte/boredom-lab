# 无聊实验室 — 展示网站

包含 100 个"毫无意义但有趣"的交互体验的 Android 应用展示网站。

## 项目结构

```
boredom-lab-website/
├── site/                          # 网站文件
│   ├── index.html                 # 单页面应用
│   ├── css/style.css              # 样式表
│   ├── js/data.js                 # 100个体验数据
│   ├── js/app.js                  # 交互逻辑
│   ├── assets/                    # 图标资源
│   └── 无聊实验室-v1.0.apk        # Android 安装包
├── installer/setup.nsi            # NSIS 安装脚本
├── build.cmd                      # 构建脚本
└── README.md
```

## 快速开始

直接双击 `site/index.html` 即可在浏览器中打开网站。

## 功能

- 🎨 100 个体验卡片展示
- 🔍 按类型/分类/关键词筛选
- 🎰 随机推荐（老虎机动画）
- 😴 无聊指数仪表盘
- 📱 响应式设计（桌面 + 手机）
- 📥 APK 下载

## 构建安装包

运行 `build.cmd` 自动完成以下步骤：
1. 复制 APK 到 site 目录
2. 复制资源文件
3. 验证网站文件完整性
4. 使用 NSIS 生成 Windows 安装包

生成的安装包：`无聊实验室-Setup-v1.0.exe`

## 技术栈

- 纯 HTML/CSS/JS，零依赖
- 可离线使用，双击打开
- CSS 自定义属性 + Grid 布局
- Canvas 背景粒子动画

## 版本

v1.0 — 2026年5月28日
