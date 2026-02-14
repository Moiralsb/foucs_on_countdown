# 打包说明：在 Android / iOS 上运行

本项目已配置 **EAS Build**，可在云端打包生成安装包，在真机或模拟器上安装运行。

## 一、前置条件

1. **Expo 账号**（免费）：[https://expo.dev/signup](https://expo.dev/signup)
2. **Node 与依赖**：已安装依赖（`npm install`）
3. **EAS CLI**（首次需安装）：
   ```bash
   npm install -g eas-cli
   ```

## 二、登录并配置

在项目根目录执行：

```bash
eas login
```

按提示用 Expo 账号登录。若未配置过项目，首次构建时会提示关联 Expo 账号，选 “Log in with your Expo account” 即可。

## 三、打包命令

### Android（APK，可直接安装）

```bash
npm run build:android
```

或：

```bash
eas build --platform android --profile preview
```

- 会生成 **APK**（preview 配置为 `buildType: "apk"`），便于直接装到手机，无需上架应用商店。
- 构建完成后在 [expo.dev](https://expo.dev) 的构建列表里可下载 APK，用数据线或扫码等方式安装到安卓设备。

### iOS（真机 / 模拟器）

```bash
npm run build:ios
```

或：

```bash
eas build --platform ios --profile preview
```

- **真机**：需要 **Apple Developer 账号**（付费）。在 [expo.dev](https://expo.dev) 的 Account → Credentials 中按提示配置 Apple 证书与描述文件，或构建时选择 “Let EAS handle it” 自动管理。
- **仅模拟器**：可在 `eas.json` 里为 iOS 的 preview 加上 `"simulator": true`，打模拟器包，无需开发者账号。

### 同时打 Android + iOS

```bash
npm run build:all
```

或：

```bash
eas build --platform all --profile preview
```

## 四、构建配置说明

- **`eas.json`**  
  - `preview`：内部测试用，Android 出 APK，iOS 出真机包（可改为模拟器包）。  
  - `production`：用于上架（Android 出 AAB，iOS 出商店用 IPA）。

- **`app.json`**  
  - `android.package`：`com.appdemocursor.dailycountdown`  
  - `ios.bundleIdentifier`：`com.appdemocursor.dailycountdown`  

如需更换包名 / Bundle ID，只改这两处并重新构建即可。

## 五、构建完成后

1. 打开 [https://expo.dev](https://expo.dev) → 你的项目 → **Builds**。
2. 找到对应构建，点击进入可看到 **Download** 或 **QR code**。
3. **Android**：下载 APK 传到手机安装，或用浏览器扫码下载。
4. **iOS**：  
   - 真机：用 TestFlight 或 Ad Hoc 安装（需在 Apple Developer 中配置设备）。  
   - 模拟器：若打了 simulator 包，在 Mac 上用 Xcode 模拟器安装该 .app 或 .ipa。

按上述步骤即可在安卓和 iOS 环境里运行当前最小可运行项目。后续若要上架商店，使用 `--profile production` 并配置好签名与商店信息即可。
