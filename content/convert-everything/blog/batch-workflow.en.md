---
title: "Batch conversion: handling a whole group of files"
description: "Select several files at once and image conversion and compression run across your CPU cores. Which tools take a batch, and how to order the steps for the fastest result."
date: 2026-12-15
lang: en
slug: batch-workflow
---

## Which tools take a batch

Most tools let you select more than one file at the picker and handle them together:

- Image conversion, compression, rotation and cropping
- Video conversion, compression and audio extraction
- Audio conversion, compression, trimming and merging
- Data format conversion

The ones that work on a single file are video trimming, speed change, GIF export, PDF merge and split, and building a PDF from images. Their output depends on that one selection, and a batch tends to produce a confusing result.

## Settle the format first

The most common mistake with a batch is mixing HEIC, JPG and PNG files and then not choosing a target format, ending up with a set of images in different sizes and at different levels of quality.

Pick one format before the batch runs and the output stays uniform.

## A sensible order

1. **Convert formats first, then do everything else.** Turn the HEIC photos into JPG, and only then compress. The logic stays easy to follow.
2. **Compress last.** Compression is a lossy step. Compressing once at the end is enough, and compressing in between costs quality for nothing.
3. **Do not run video and audio at the same time.** A batch of video conversions already uses the CPU heavily, and adding a batch of audio work slows both down.

## How the parallelism works

Image conversion and compression are split across the CPU cores. On a four-core phone, four files are handled at once, which is a good deal quicker than working through them one by one.

Encoding is where the time goes. Turning a two-minute 4K clip into AVI means MPEG-2 software encoding, which takes noticeably longer than producing an MP4.

## After the batch finishes

Results land in the output folder together. You can look at them one by one, share them one by one, or share the whole set at once. For a batch, open the system share sheet and choose Save to Files or AirDrop.

The activity history keeps a record of every job, so you can check whether the last batch actually finished.
