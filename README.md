# 定时表单助手 · 在线更新通道

> 这个仓库**只有更新接口和发布产物**，源码在私有仓库。

App 启动时和用户点「检查更新」时，读取本仓库的 `update.json`。

## 访问地址

```
https://ghproxy.net/https://raw.githubusercontent.com/EyEsPee/auto-form-sniper-update/main/update.json
https://gh-proxy.com/https://raw.githubusercontent.com/EyEsPee/auto-form-sniper-update/main/update.json
https://raw.githubusercontent.com/EyEsPee/auto-form-sniper-update/main/update.json
```

App 内置了上面三个源，按顺序试，第一个成功的就用。

> **为什么要走镜像**：`raw.githubusercontent.com` 在国内 TLS 握手会被重置
> （实测 `Connection reset by peer`），直连取不到。前面两个是加速镜像。

## update.json 格式

```json
{
  "version": "1.0.5",
  "versionCode": 3,
  "url": "https://github.com/EyEsPee/auto-form-sniper-update/releases/download/v1.0.5/app.apk",
  "notes": "修复了 xxx；新增 yyy",
  "size": 646777,
  "force": false,
  "publishedAt": "2026-12-01"
}
```

| 字段 | 必填 | 说明 |
|---|---|---|
| `version` | ✅ | 最新版本号。客户端拿它和自己的版本比 |
| `url` | | 安装包直链。留空则弹窗里没有「立即更新」按钮 |
| `notes` | | 更新说明，显示在弹窗正文 |
| `size` | | 字节数，弹窗里显示 KB |
| `force` | | `true` 时弹窗不能取消 |
| `page` | | **留空**。客户不需要看到发布页 |

## 发新版的步骤

1. 在私有仓库改代码、打包
2. 在本仓库建 Release（比如 `v1.0.5`），把安装包传上去
3. 复制下载直链
4. 改 `update.json` 的 `version`、`url`、`notes`、`size`
5. 提交推送

客户下次检查就会看到弹窗。

> Release 附件直链在下国内也慢，必要时同样套镜像：
> `https://ghproxy.net/<Release 直链>`

## 客户端行为

**启动时（静默）**

```
读 update.json
  ├─ 没新版本 → 什么都不显示
  └─ 有新版本 → 弹窗
        ├─ [立即更新]  → 下载 → 系统安装器
        ├─ [忽略]      → 关闭
        └─ ☑ 不再提醒这个版本 → 记住 dsh.xml 的 ignored_update_version
```

发**更高**版本时，`latest != ignored`，会重新提示。

**设置 → 检查更新（手动）**

同样的弹窗，但没有「不再提醒」复选框；没新版本时给 Toast 提示。

## 为什么源码仓库是私有的

`auto-form-sniper` 仓库含协议实现、授权算法、发码工具，必须私有。

客户端只访问本仓库（公开），能拿到的只有版本号和成品安装包。
