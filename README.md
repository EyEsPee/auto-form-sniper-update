# 定时表单助手 · 在线更新通道

这个仓库**只有更新接口和发布产物**，源码在私有仓库。

App 启动时和用户点「检查更新」时，读取本仓库的 `update.json`。

## 当前文件

| 文件 | 用途 |
|---|---|
| `update.json` | 版本清单，客户端读取这个 |
| `README.md` | 本说明（客户端不读） |

## update.json 格式

```json
{
  "version": "1.0.5",
  "versionCode": 3,
  "url": "https://github.com/EyEsPee/auto-form-sniper-update/releases/download/v1.0.5/定时表单助手.apk",
  "notes": "修复了 xxx；新增 yyy",
  "size": 646777,
  "force": false,
  "publishedAt": "2026-12-01"
}
```

| 字段 | 必填 | 说明 |
|---|---|---|
| `version` | ✅ | 最新版本号。客户端拿它和自己的版本比 |
| `url` | | 安装包直链。留空则弹窗里不给「立即更新」按钮 |
| `notes` | | 更新说明，显示在弹窗正文 |
| `size` | | 字节数，弹窗里显示 KB |
| `force` | | `true` 时弹窗不能取消，必须更新 |
| `page` | | 发布页。**留空**，客户不需要看到 |

## 发新版的步骤

1. 在私有仓库改代码、打包 APK / exe
2. 在本仓库建一个 Release（比如 `v1.0.5`），把安装包传上去
3. 复制下载直链
4. 改 `update.json` 的 `version`、`url`、`notes`、`size`
5. 提交推送

客户端下次检查就会看到弹窗。

## 为什么源码仓库是私有的

`auto-form-sniper` 仓库含协议实现、授权算法、发码工具，必须私有。

客户端只访问本仓库（公开），能拿到的只有版本号和成品安装包。
