---
title: "关于 Formatly 的常见问题"
description: "哪些格式暂时不支持、文件能处理多大、铃声怎么做、转换结果保存多久——Formatly 常见问题的直接回答，不绕弯子。"
date: 2026-12-16
lang: zh
slug: common-questions
---

## Formatly 需要联网吗？

不需要。所有处理都在手机本地完成，飞行模式下也能用。

## 我的文件会被上传吗？

不会。应用里没有文件上传通道。选文件用系统相册和文件选择器，结果直接写回相册或「文件」。应用内仅有的联网发生在免费版播放广告和 Pro 订阅校验时，都与你的文件无关。

## 支持哪些图片、视频和音频格式？

- **图片**：读 JPG、PNG、WebP、BMP、HEIC、HEIF、TIFF、TGA、ICO；导出 JPG、PNG、WebP、BMP、TIFF、TGA、ICO、CUR
- **视频**：导出 MP4、MOV、M4V、MKV、AVI、FLV、TS、M2TS、MTS、MPG、MPEG、3GP、3G2；另可读入 WebM、WMV
- **音频**：导出 MP3、WAV、AAC、M4A、FLAC、OGG、AMR、3GA；另可读入 MP3、WAV、AAC、M4A、FLAC、OGG

完整清单见《[Formatly 支持的格式清单](/zh/convert-everything/blog/supported-formats-overview/)》。

## 有哪些格式不支持？

RAR 和 7Z 暂时不能解压，需要授权组件，不适合放进离线应用。GIF 不能作为图片导入，动图请用「视频转 GIF」或「GIF 制作」。HEIC、HEIF、WebM、WMV 只能读不能写。

## 文件能有多大？

单个导出文件上限 512 MB。PDF 合并的输入文件合计不超过 200 MB。几百 MB 的视频采用内存映射读取，不会一次性全部载入内存。

## 可以一次处理多个文件吗？

可以。图片转换与压缩会按 CPU 核心并行处理。视频剪辑、变速、转 GIF、PDF 合并这类操作一次处理一个文件。

## 怎么做 iPhone 铃声？

音频工具里导出 M4R，长度会自动裁到 30 秒以内。保存到「文件」后，在系统的铃声设置里添加。

## 转换结果保存多久？

结果会在输出目录保留七天，之后自动清理。重要的文件请及时存到相册、「文件」或 iCloud Drive。

## 有没有 OCR？

没有。Formatly 专注格式转换，不做文字识别。需要从图片里提取文字，可以使用专门的扫描类应用。

## 有广告吗？

免费版在进入功能页面时会播放一段激励广告，看完即可继续使用。订阅 Pro 后广告全部消失。

## 订阅怎么收费？

Pro 通过 App Store 提供两种计划：周订阅（自动续费，可随时取消）和终身买断（一次性付费，不自动续费）。价格以 App Store 页面显示为准。全部工具在免费版里都能用，Pro 的作用只是去掉广告。

## 换手机后订阅还在吗？

在。用原来的 App Store 账户登录，在应用内选择「恢复购买」即可恢复周订阅或终身买断。
