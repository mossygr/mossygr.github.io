---
title: "Juice Shop, blue team: what the pentest left in the logs"
short: "Juice Shop: logs"
description: "Log analysis of the Juice Shop access log after the pentest: what shows, what is missing, why it is missing and how to close the blind spot."
section: lab
date: "2026-12-25T19:00:00+02:00"
tags: [Blue team]
image:
  path: /assets/img/juice-shop-logs/order.webp
  alt: "/ftp is registered on line 307 and the logger on line 372"
lab:
  platform: OWASP Juice Shop
  kind: download
  topic: Web
  tools: [grep, awk, access.log]
---

| | |
|---|---|
| **Source** | `access.log` of Juice Shop 20.5.0, Combined Log Format |
| **Activity** | The steps of the [pentest report](/en/posts/juice-shop-report/), on a clean instance |
| **Question** | Which of the three findings can be proven from the log alone? |
| **Findings** | 1 blind spot in the logging |

**Executive summary.** The most serious finding of the pentest, access to `/ftp/`, is not logged. The cause is the order of the middleware in Express: `/ftp` answers before the logger runs. After the fix, the same request is logged and raises an alert.

> **What you need.** The lab from the [first guide](/en/posts/juice-shop/), installed without Docker, so that you have access to its files. Run the steps of the report first, so that the log has some activity. The commands run in the folder that contains `juice-shop_20.5.0`.

The signs are the same as in the report: `[?]` the hypothesis, `[+]` what the evidence confirmed, `[-]` what did not turn up.

## Acquisition {#acquisition}

In the report I was the attacker. Here I am the analyst, and all I have is a log. I work on a copy and keep its hash, so that I can prove it did not change along the way.

```bash
cp juice-shop_20.5.0/logs/access.log.* access.log
sha256sum access.log
wc -l access.log
tail -n 1 access.log
```

![The hash of the file, its 40 entries and the last one of them](/assets/img/juice-shop-logs/acquisition.webp "Evidence 1. The hash, the count and one entry to see the format.")

[+] 40 entries in Combined Log Format: IP, timestamp, request, status, bytes, Referer, User-Agent. Times are in UTC. Your numbers will differ. If the lab ran for more than one day, type the date in place of the `*`.

## Triage {#triage}

[?] First question: how many different clients? I split every entry at the quotes, which makes the sixth field the User-Agent, and count.

```bash
awk -F'"' '{print $6}' access.log | sort | uniq -c
```

![Three entries from curl and 37 from Chrome](/assets/img/juice-shop-logs/clients.webp "Evidence 2. Two clients: curl and a browser.")

[+] One browser and one `curl`. The client itself declares the User-Agent and can change it easily, so I treat it as an indication, not as an identity.

[-] `curl` has three entries. In the report I sent eight requests with `curl`. Five are missing.

## LOG-01: Blind spot at /ftp {#log-01}

[?] I start with the most serious one, JS-02. As a control I also search for `/nothing-here`, requested in the same step with the same tool. If both are missing, the logger was not working. If only one is, the problem is that specific path.

```bash
grep -cE '"(GET|HEAD) /ftp' access.log
grep -c 'nothing-here' access.log
```

![Zero entries for /ftp and two for nothing-here](/assets/img/juice-shop-logs/blind-spot.webp "Evidence 3. Zero for /ftp, two for the control.")

[-] Not one request to `/ftp`. The logger was working, so I have a blind spot at this path.

[?] There may be an indirect trace. I search for `/ftp` in every field of the entry, not only in the request.

```bash
grep '/ftp' access.log
```

![One entry for favicon.ico, with /ftp/ as its Referer](/assets/img/juice-shop-logs/referer.webp "Evidence 4. The browser asked for the favicon and said from which page.")

[+] The request is for `favicon.ico`, but the Referer is `http://localhost:3000/ftp/`. At 14:06:50 somebody had the listing open in a browser. I had downloaded `acquisitions.md` with `curl`, which sends no Referer. For the document itself there is no trace at all.

[?] In Express every request goes through the middleware in the order they were registered. Whichever sends a response ends the chain. If the logger is registered after `/ftp`, it never sees it.

```bash
grep -nE "use\('/ftp',|combined" juice-shop_20.5.0/build/server.js
```

![/ftp on line 307 and the logger on line 372](/assets/img/juice-shop-logs/order.webp "Evidence 5. First /ftp, and 65 lines later the logger.")

[+] Root cause: `/ftp` is registered on line 307 and the logger on line 372. The same goes for every static file served before the logger. That is why the requests for the home page and for `main.js` are missing too.

| LOG-01 | Low |
|---|---|
| **Classification** | <span class="id">CWE-778</span>, <span class="id">OWASP A09:2025</span> |
| **Evidence** | [3](#evidence-3), [4](#evidence-4), [5](#evidence-5) |
| **Impact** | Data exfiltration from `/ftp/` without a trace. During incident response I cannot say which files leaked |
| **Remediation** | Make the logger the first middleware. In production, keep an access log on the reverse proxy too |
| **Retest** | The request for `acquisitions.md` shows up in the log: [9](#evidence-9) |

## Correlation for the other two {#correlation}

[?] JS-01 is a client-side route, so `score-board` will not be in the log. Once the page loads, however, it makes API calls of its own. I look for those.

```bash
grep -c 'score-board' access.log
awk '{print $4, $7}' access.log | grep -E 'sort=name|Hints|tags'
```

![Zero for score-board, but three API calls at 14:06:43 and 14:06:44](/assets/img/juice-shop-logs/route.webp "Evidence 6. The route is missing, the API calls of the page are not.")

[+] Within one second the browser asked for all the challenges, their hints and their tags. The pattern does not appear again in the rest of the log. It is a behavioral indicator for the Score Board, not proof.

[?] JS-03 wrote to the database, so there must be a POST. The access log does not keep the request body, so I will find the rating in the record itself.

```bash
grep 'POST' access.log
curl -s localhost:3000/api/Feedbacks | grep -o 'No stars[^}]*'
```

![The POST at 14:07:39 with 201, and the record with createdAt in the same second](/assets/img/juice-shop-logs/post.webp "Evidence 7. The same second in the log and in createdAt.")

[+] The POST happened at 14:07:39 and the `createdAt` of the record is 14:07:39.466. The correlation ties the client in the log to the `"rating":0` in the database.

## Remediation {#fix}

I keep a backup, open `build/server.js` and move the whole `HTTP request logging` block above `Compression for all requests`. It is 10 lines, including the comment.

```bash
cp juice-shop_20.5.0/build/server.js server.js.bak
nano juice-shop_20.5.0/build/server.js
grep -nE "use\('/ftp',|combined" juice-shop_20.5.0/build/server.js
```

![The logger is now on line 214 and /ftp on line 317](/assets/img/juice-shop-logs/fixed.webp "Evidence 8. The order changed: the logger comes first.")

[+] The logger is now first. I restart the lab and repeat exactly the request that had been lost.

```bash
curl -s localhost:3000/ftp/acquisitions.md -o /dev/null
tail -n 1 juice-shop_20.5.0/logs/access.log.*
```

![The GET for acquisitions.md in the log, with 200 and 909 bytes](/assets/img/juice-shop-logs/retest.webp "Evidence 9. The same request, now with an entry.")

[+] Retest passed. I have the time, the client, the file, the status and the size. The cost is that all static files are now logged as well, so the log grows faster.

## Detection {#detection}

[?] Now that the event is in the log, I can write a rule for it. The only file in `/ftp/` with a public link is `legal.md`. Anything else requested from there deserves an alert.

```bash
tail -n 0 -F juice-shop_20.5.0/logs/access.log.* | grep --line-buffered '"GET /ftp/' | grep -v 'legal.md'
```

From a second terminal I request `legal.md` first and `acquisitions.md` after it.

![Only the request for acquisitions.md shows up](/assets/img/juice-shop-logs/alert.webp "Evidence 10. Two requests, one alert.")

[+] A true positive for `acquisitions.md`, no false positive for `legal.md`. In production the same rule goes into the SIEM.

## Coverage {#coverage}

| Finding | Before | After |
|---|---|---|
| <span class="id">[JS-01](/en/posts/juice-shop-report/#js-01)</span> | Behavioral indicator | Same |
| <span class="id">[JS-02](/en/posts/juice-shop-report/#js-02)</span> | No direct trace | Full entry and an alert |
| <span class="id">[JS-03](/en/posts/juice-shop-report/#js-03)</span> | Client and time, not the value | Same. The value needs an application log |

A log that shows nothing does not mean that nothing happened. Before I rely on one, I send a known request and check that it is recorded.

**Limitations.** Everything ran on the same computer, which is why the IP is `::1` throughout. In a real incident the correlation would start from the IP and the session.

**References.** [CWE-778: Insufficient Logging](https://cwe.mitre.org/data/definitions/778.html), [OWASP A09:2025 Security Logging and Alerting Failures](https://top10.owasp.org/2025/A09_2025-Security_Logging_and_Alerting_Failures/), [Express: Writing middleware](https://expressjs.com/en/4x/guide/writing-middleware/).
