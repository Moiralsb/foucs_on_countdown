# 每日任务倒计时

基于 **Expo (React Native)** 的跨平台应用，支持 **Android** 与 **iOS**。提供每日任务倒计时卡片、统计日历与通知提醒。

## 功能概览

- **任务卡片**：添加任务时选择图标、分类、描述与倒计时时长；创建后仅可删除，不可修改。
- **倒计时**：点击卡片进入倒计时；结束后有**页面提示、震动与鼓励语**（可选：在 `assets/complete.mp3` 放入音效文件可播放完成音）。
- **统计与日历**：按日统计各卡片完成次数，日历视图展示每日完成总数。
- **通知提醒**：在「设置」中勾选每日必做任务并设置提醒时间；到点发送通知，若 30 分钟内未完成则再提醒，最多再提醒 2 次。

## 环境要求

- Node.js 20+（推荐 20.19.4+）
- npm 或 yarn
- Android：Android Studio / 真机或模拟器  
- iOS：Xcode（仅 macOS）+ 模拟器或真机

## 安装与运行

```bash
# 安装依赖（已安装可跳过）
npm install

# 启动开发服务器
npm start
```

然后：

- **Android**：按终端提示按 `a`，或执行 `npm run android`（需连接设备或启动模拟器）。
- **iOS**：在 Mac 上按 `i` 或执行 `npm run ios`。
- 也可用 **Expo Go** 扫码在真机预览（部分原生功能在 Expo Go 中可能受限）。

## 项目结构

```
├── App.tsx                 # 入口，Provider + 导航
├── src/
│   ├── context/
│   │   └── CardsContext.tsx  # 卡片、执行记录、通知设置状态
│   ├── navigation/
│   │   ├── index.tsx        # 栈 + 底部 Tab 导航
│   │   └── types.ts         # 路由参数类型
│   ├── screens/
│   │   ├── HomeScreen.tsx     # 任务列表 + 删除
│   │   ├── CreateCardScreen.tsx  # 新建卡片（图标/分类/描述/时长）
│   │   ├── CountdownScreen.tsx    # 倒计时与完成提示
│   │   ├── CalendarScreen.tsx     # 日历与每日执行次数
│   │   └── SettingsScreen.tsx     # 通知与必做任务设置
│   ├── storage.ts           # AsyncStorage 读写
│   ├── notifications.ts     # 本地通知调度与权限
│   ├── types.ts             # 数据类型
│   └── constants/icons.ts   # 图标与分类配置
└── app.json                # Expo 配置（含通知权限等）
```

## 可选：完成提示音

在项目根目录创建 `assets` 文件夹，放入 `complete.mp3`。在 `src/screens/CountdownScreen.tsx` 中取消完成音效相关注释即可在倒计时结束时播放。

## 构建独立安装包（Android / iOS）

详见 **[BUILD.md](./BUILD.md)**。简要步骤：

```bash
# 1. 安装 EAS CLI（首次）
npm install -g eas-cli

# 2. 登录 Expo 账号
eas login

# 3. 打包（二选一或同时）
npm run build:android   # 生成 Android APK
npm run build:ios      # 生成 iOS 安装包
npm run build:all      # 同时打 Android + iOS
```

构建完成后在 [expo.dev](https://expo.dev) 项目页的 Builds 中下载安装包。

## 技术栈

- Expo SDK 54、React Native、TypeScript  
- React Navigation（Stack + Bottom Tabs）  
- AsyncStorage、expo-notifications、expo-haptics  

---

采用 **vibe coding** 方式开发，便于在 Cursor 中继续迭代功能与界面。
