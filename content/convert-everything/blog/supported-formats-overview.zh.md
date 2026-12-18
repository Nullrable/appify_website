---
title: "Formatly 支持的格式清单：图片、视频、音频和其他"
description: "一份完整对照：Formatly 能读和能写的图片、视频、音频、文档、字幕、数据与压缩包格式，附每类格式的用途说明。"
date: 2026-12-14
lang: zh
slug: supported-formats-overview
---

下面这份清单按类别列出 Formatly 的格式支持情况。「可读取」表示能作为输入打开，「可导出」表示转换后能存成这个格式。

## 图片格式

| 格式 | 可读取 | 可导出 | 常见用途 |
| --- | --- | --- | --- |
| JPG / JPEG | 是 | 是 | 照片分享、体积最小 |
| PNG | 是 | 是 | 透明背景、截图、图标 |
| WebP | 是 | 是 | 网页图片，画质与体积兼顾 |
| BMP | 是 | 是 | Windows 位图，体积大 |
| TIFF | 是 | 是 | 印刷、归档，保留完整画面信息 |
| TGA | 是 | 是 | 游戏和影视素材 |
| ICO | 是 | 是 | Windows 图标 |
| CUR | 否 | 是 | Windows 鼠标指针 |
| HEIC / HEIF | 是 | 否 | iPhone 拍摄的照片 |
| GIF | 否 | 否 | 动图需用「视频转 GIF」或「GIF 制作」 |

## 视频格式

| 格式 | 可读取 | 可导出 | 常见用途 |
| --- | --- | --- | --- |
| MP4 | 是 | 是 | 通用首选 |
| MOV | 是 | 是 | iPhone 原生录制 |
| M4V | 是 | 是 | iTunes 使用的封装 |
| MKV | 是 | 是 | 影音文件常用 |
| AVI | 是 | 是 | 老设备与剪辑软件 |
| FLV | 是 | 是 | Flash 时代遗留格式 |
| TS / M2TS / MTS | 是 | 是 | 机顶盒与录制文件 |
| MPG / MPEG | 是 | 是 | 通用 MPEG-2 |
| 3GP / 3G2 | 是 | 是 | 老手机与低配设备 |
| WebM | 是 | 否 | 网页视频 |
| WMV | 是 | 否 | Windows 媒体文件 |

## 音频格式

| 格式 | 可读取 | 可导出 | 常见用途 |
| --- | --- | --- | --- |
| MP3 | 是 | 是 | 通用分享 |
| WAV | 是 | 是 | 未压缩，保留原始数据 |
| AAC | 是 | 是 | 苹果生态常见 |
| M4A | 是 | 是 | 苹果生态常见 |
| FLAC | 是 | 是 | 无损压缩，体积小 |
| OGG | 是 | 是 | 开放格式 |
| AMR | 否 | 是 | 手机语音录音 |
| 3GA | 否 | 是 | 旧版 3G 录音格式 |

## 文档与字幕

- 文档互转：TXT、Markdown、HTML、RTF、PDF
- 字幕互转：SRT、VTT

## 数据格式

JSON、CSV、TSV、XML、YAML、TOML、NDJSON 相互转换。YAML 只作为输入读取，不能导出。

## 压缩包

- 解压：ZIP、TAR、GZIP、TAR.GZ、XZ、TAR.XZ、TAR.BZ2
- 打包：ZIP、TAR、GZIP、TAR.GZ、XZ、TAR.XZ

RAR 和 7Z 暂不支持。

## 一句话记忆

拿不准的时候记住这条：**能读的比能写的多**。HEIC、WebM、WMV 这类格式只做输入，其他主流格式都能双向转换。
