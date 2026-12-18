---
title: "The formats Formatly supports, from images to archives"
description: "A complete reference of the image, video, audio, document, subtitle, data and archive formats Formatly reads and writes, with a note on what each one is good for."
date: 2026-12-14
lang: en
slug: supported-formats-overview
---

The list below covers every format Formatly handles. "Read" means it can be opened as an input, "write" means a result can be saved in that format.

## Image formats

| Format | Read | Write | Typical use |
| --- | --- | --- | --- |
| JPG / JPEG | Yes | Yes | Photos and sharing, smallest files |
| PNG | Yes | Yes | Transparency, screenshots, icons |
| WebP | Yes | Yes | Web images, good quality at a small size |
| BMP | Yes | Yes | Windows bitmaps, large files |
| TIFF | Yes | Yes | Printing and archiving, keeps the most detail |
| TGA | Yes | Yes | Game and film assets |
| ICO | Yes | Yes | Windows icons |
| CUR | No | Yes | Windows mouse pointers |
| HEIC / HEIF | Yes | No | Photos taken on an iPhone |
| GIF | No | No | Use "Video to GIF" or the GIF maker instead |

## Video formats

| Format | Read | Write | Typical use |
| --- | --- | --- | --- |
| MP4 | Yes | Yes | The safe default |
| MOV | Yes | Yes | Recorded on an iPhone |
| M4V | Yes | Yes | The container iTunes uses |
| MKV | Yes | Yes | Common for movies and shows |
| AVI | Yes | Yes | Older devices and editors |
| FLV | Yes | Yes | A leftover from the Flash era |
| TS / M2TS / MTS | Yes | Yes | Set-top boxes and recording equipment |
| MPG / MPEG | Yes | Yes | General MPEG-2 |
| 3GP / 3G2 | Yes | Yes | Older phones and low-end hardware |
| WebM | Yes | No | Video on the web |
| WMV | Yes | No | Windows media files |

## Audio formats

| Format | Read | Write | Typical use |
| --- | --- | --- | --- |
| MP3 | Yes | Yes | Sharing anywhere |
| WAV | Yes | Yes | Uncompressed, keeps the original data |
| AAC | Yes | Yes | Common in the Apple ecosystem |
| M4A | Yes | Yes | Common in the Apple ecosystem |
| FLAC | Yes | Yes | Lossless compression in a small file |
| OGG | Yes | Yes | An open format |
| AMR | No | Yes | Phone voice recordings |
| 3GA | No | Yes | Older 3G voice recordings |

## Documents and subtitles

- Documents: TXT, Markdown, HTML, RTF and PDF convert between each other
- Subtitles: SRT and VTT convert between each other

## Data formats

JSON, CSV, TSV, XML, YAML, TOML and NDJSON convert between each other. YAML can be read but not written.

## Archives

- Unpack: ZIP, TAR, GZIP, TAR.GZ, XZ, TAR.XZ, TAR.BZ2
- Repack: ZIP, TAR, GZIP, TAR.GZ, XZ, TAR.XZ

RAR and 7Z are not supported.

## The one rule worth remembering

**More formats can be read than can be written.** HEIC, WebM and WMV are input only. Everything else in common use works in both directions.
