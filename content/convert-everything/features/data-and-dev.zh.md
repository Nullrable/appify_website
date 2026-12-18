---
title: "数据格式转换与开发者小工具"
description: "JSON、CSV、TSV、XML、YAML、TOML、NDJSON 之间互转，SQL 支持 MySQL、PostgreSQL、SQL Server、DB2 方言格式化，外加 Base64、URL、HEX、SHA-256 等编解码与哈希工具。"
date: 2026-12-13
lang: zh
slug: data-and-dev
---

## 数据格式互转

| 格式 | 说明 |
| --- | --- |
| JSON | 嵌套结构，最常用 |
| CSV / TSV | 表格数据，逗号或制表符分隔 |
| XML | 带标签的结构化数据 |
| YAML | 配置文件常用，人读起来顺 |
| TOML | 配置文件常用，键值对写法 |
| NDJSON | 每行一个 JSON 对象，适合日志和大数据 |

转换前可以设置缩进、字段顺序和引号风格，生成的文件直接贴进项目里就能用。

## SQL 格式化

把乱糟糟的 SQL 语句整理成规范缩进，并做基本的语法校验。支持 MySQL、PostgreSQL、SQL Server、DB2 四种方言。

YAML 目前只能作为输入读取，不能导出为 YAML。

## 编解码

- **Base64**：编码与解码
- **URL**：百分号编码与解码
- **HEX**：十六进制表示
- **Binary**：二进制表示
- **Unicode**：转义与还原

## 哈希与校验

- **SHA-256**：常用于文件校验
- **MD5**：兼容性更广，但只适合做非安全用途的指纹
- **Validate**：检查文件是不是某个格式，比如一份 JSON 有没有语法错误

## 谁用得上

- 接口联调时把接口返回的 JSON 转成 CSV 丢进表格
- 配置文件需要换格式时随手改一下
- 下载了 SHA-256 校验值却不知道文件对不对
- 一段 Base64 字符串需要还原成原文
