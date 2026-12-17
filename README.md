# YiQi 英雄动效设计工作台

工作台支持 173 名英雄与 865 个技能位。每次切换英雄默认选择 R。856 个技能位可按需播放线上原片，有 9 个技能位可通过上传补充。站点加载时只读取界面和索引，进入「动作」且选中具体技能后才请求相应视频。

## 三步制作

1. **立绘**。选择拟真卡通 Q 版、金铲铲 / LOL 风格或鸭子风格，支持批量生成与上传自己的透明立绘。乌鸦、狗头可使用 TiWi 定稿。英雄简介来自 Riot Data Dragon，角色外观由本项目绘制。
2. **动作**。选用立绘后选择技能参考视频，支持线上原片、本地视频和允许跨域读取的视频直链。用 3D 参照观察动作和记录关键时刻，按需调整步幅、前倾、普攻出手、技能时长和发力点。交付八类十段，包括呼吸、移动、三段普攻、受伤、击杀、所选技能、胜利和死亡。
3. **迭代**。查看关键帧和时序，按数值提出修改，生成新版本后同屏对照。可输出立绘、透明 APNG、动作清单、独立图鉴和可编辑工程。

## 启用 ChatGPT

获取本仓库的代码后，进入 `workbench` 文件夹，双击「启动三步工作台.cmd」。在本机页面手工输入 BaseURL 和 API Key，工作台使用 Windows 当前账户加密保存，支持生图和审片。公开站提供本地生成、调整和导出。两个入口之间可通过工程文件交换草稿。

## 素材与源码

- [阿卡丽与卡尔萨斯 SVG 定稿维护流程](workbench/svg-studio.md)

- [乌鸦十段图鉴](examples/swain.html) · [狗头十段图鉴](examples/nasus.html)
- [成品素材与下载清单](ASSETS.md)
- [工作台源码](workbench/) · [制作 Skill](skills/yiqi-hero-motion-studio/SKILL.md)
- [Riot Data Dragon](https://developer.riotgames.com/docs/lol#data-dragon) · [Khada 3D 参照](https://modelviewer.lol/)

在 `workbench` 运行 `python -X utf8 build.py` 可构建单文件页面。复制构建出的三步版 HTML 到站点根目录并命名为 `index.html` 即可更新公开页。站点可托管在 GitHub Pages，发布源使用主分支根目录。
