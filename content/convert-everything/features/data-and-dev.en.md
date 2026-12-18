---
title: "Data format conversion and developer utilities"
description: "Move between JSON, CSV, TSV, XML, YAML, TOML and NDJSON, format SQL for MySQL, PostgreSQL, SQL Server or DB2, and encode or hash data with Base64, URL, HEX and SHA-256."
date: 2026-12-13
lang: en
slug: data-and-dev
---

## Converting data formats

| Format | What it is |
| --- | --- |
| JSON | Nested structures, and the most common of the lot |
| CSV / TSV | Tabular data separated by commas or tabs |
| XML | Structured data with tags |
| YAML | Configuration files, written to be read by people |
| TOML | Configuration files, written as key and value pairs |
| NDJSON | One JSON object per line, used for logs and large data |

Indentation, field order and quoting style can be set before you convert, so the output drops straight into a project.

## Formatting SQL

Clean up a messy query with consistent indentation and run a basic syntax check. MySQL, PostgreSQL, SQL Server and DB2 dialects are supported.

YAML can be read but not written.

## Encoding

- **Base64** encode and decode
- **URL** percent encoding and decoding
- **HEX** hexadecimal representation
- **Binary** binary representation
- **Unicode** escaping and restoring

## Hashing and validation

- **SHA-256** for verifying a downloaded file
- **MD5** for fingerprints where security does not matter
- **Validate** checks whether a file really is the format it claims to be, such as JSON with a syntax error in it

## Who ends up here

- Turning an API response into CSV so it can go into a spreadsheet
- Rewriting a config file into a different format
- Checking a download against a published checksum
- Decoding a Base64 string back into readable text
