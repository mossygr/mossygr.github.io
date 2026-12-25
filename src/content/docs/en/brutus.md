---
title: "Brutus: from SSH brute force to persistence, in two logs"
short: "Brutus"
description: "A Hack The Box Sherlock: how auth.log and wtmp show who got in by brute force, what they left behind and what cannot be proven."
section: lab
date: "2026-12-25T23:50:00+02:00"
tags: [Linux, Forensics]
image:
  path: /assets/img/brutus/sessions.webp
  alt: "Sessions 34 and 37 in auth.log"
lab:
  platform: Hack The Box
  kind: challenge
  topic: Blue team
  tools: [grep, awk, utmp.py]
---

| | |
|---|---|
| **Sources** | `auth.log` and `wtmp` from a Linux server running Confluence |
| **Scenario** | Brute force against the SSH service of the server |
| **Question** | Did the attacker get in, and what did they do next? |
| **Answer** | Yes, as `root`. They created an account with `sudo` and read the password hashes |

**Executive summary.** The IP `65.2.161.68` found the `root` password by brute force within seconds. A minute later it logged in by hand, created the user `cyberjunkie` with `sudo` rights, read `/etc/shadow` and requested a persistence tool with `curl`. At the end of the log it was still connected.

> **What you need.** The Brutus file from the Hack The Box Sherlocks, a Linux terminal and Python 3. The password of the zip is on its page. This guide holds every answer: if you want to solve it first, stop after Triage.

The signs: `[?]` the hypothesis, `[+]` what the evidence confirmed, `[-]` what did not turn up.

## Acquisition {#acquisition}

I keep the hashes first, so that I can prove the files did not change along the way. Then I look at how many entries I have and which period they cover.

```bash
sha256sum auth.log wtmp
wc -l auth.log
head -n 1 auth.log
tail -n 1 auth.log
```

![The hashes, the 385 lines and the first and last entry](/assets/img/brutus/acquisition.webp "Evidence 1. 385 entries, from 06:18:01 to 06:41:01.")

[+] I have 23 minutes of 6 March. `auth.log` records neither the year nor the timezone. I will get both from `wtmp`.

## Triage {#triage}

[?] Which services write to the log? The fifth field of every entry is the name of the process.

```bash
awk '{print $5}' auth.log | cut -d'[' -f1 | sort | uniq -c | sort -rn
```

![257 entries from sshd and one from useradd](/assets/img/brutus/triage.webp "Evidence 2. Mostly sshd, but there is a useradd too.")

[+] 257 of the 385 entries come from `sshd`. There are also `groupadd`, `useradd` and `usermod`: somebody changed accounts within these 23 minutes.

## Brute force {#brute-force}

[?] In a brute force one IP has many failures in a short time. I count the failures per IP, then look at the first and the last one.

```bash
grep 'Failed password' auth.log | grep -oE 'from [0-9.]+' | sort | uniq -c
grep 'Failed password' auth.log | sed -n '1p;$p' | cut -d' ' -f4,6-
```

The `cut` hides the date and the hostname, which are the same in every entry.

![48 failures from 65.2.161.68, from 06:31:33 to 06:31:42](/assets/img/brutus/failed.webp "Evidence 3. 48 failures in 9 seconds, all from one IP.")

[+] Nobody types five attempts per second. This is an automated brute force from `65.2.161.68`.

## Initial access {#initial-access}

[?] Failures alone are noise. The question is whether the same IP also has a success.

```bash
grep 'Accepted' auth.log | cut -d' ' -f4,6-
```

![Four successful logins, three of them from 65.2.161.68](/assets/img/brutus/accepted.webp "Evidence 4. The brute force IP got in three times.")

[+] `65.2.161.68` got in as `root` at 06:31:40, while the brute force was still running.

[?] There is also a `root` login from `203.101.190.9`. A second attacker or the administrator? `wtmp` keeps the login history, so it gives me a baseline. It is binary, so I read it with the `utmp.py` that comes with the files.

```bash
TZ=UTC python3 utmp.py wtmp | grep '"USER"' | cut -f5,6,10
```

![203.101.190.9 logs in since January, 65.2.161.68 only on 6 March](/assets/img/brutus/baseline.webp "Evidence 5. The login history. Only the last two entries are out of place.")

[+] `203.101.190.9` has been logging in since January, so it is most likely the administrator. `65.2.161.68` does not appear before 6 March 2024.

> **A trap with the time.** `utmp.py` prints the time of your own computer. Without `TZ=UTC`, in Greece I would have read 08:32:45 instead of 06:32:45, and the timeline would have been two hours off.

[?] `auth.log` has two `root` logins by the attacker, `wtmp` only one. I check how long each of them lasted.

```bash
grep -E 'New session|logged out' auth.log | cut -d' ' -f4,6-
```

![Session 34 opens and closes at 06:31:40, session 37 opens at 06:32:44](/assets/img/brutus/sessions.webp "Evidence 6. Session 34 lasted less than a second, session 37 almost five minutes.")

[+] Session 34 is the tool: it found the password and disconnected. It opened no terminal, which is why `wtmp` does not have it. Session 37 is a person: `wtmp` shows a terminal at 06:32:45, one second after the password was accepted.

## Persistence {#persistence}

[?] With `root` access, the usual next move is a second way in. The `useradd` from Triage fits.

```bash
grep -E 'useradd|usermod|passwd\[' auth.log | cut -d' ' -f4,6-
```

![cyberjunkie is created at 06:34:18 and joins the sudo group at 06:35:15](/assets/img/brutus/account.webp "Evidence 7. A new user, a password and sudo membership, within a minute.")

[+] They created `cyberjunkie` and added it to the `sudo` group. The command came from `/dev/pts/1`, the terminal of session 37. If the `root` password changes, the attacker still has access.

## Privileged actions {#privileged-actions}

[?] Session 37 closes at 06:37:24, and 10 seconds later `cyberjunkie` logs in. Every `sudo` writes the full command to `auth.log`.

```bash
grep 'COMMAND=' auth.log | cut -d' ' -f4,6-
```

![cat on /etc/shadow and curl for linper.sh](/assets/img/brutus/commands.webp "Evidence 8. The two commands they ran with sudo.")

[+] They read `/etc/shadow`, so I treat the hashes of every account as exposed. Then they requested `linper.sh`, which its repository describes as a Linux Persistence Toolkit.

## Scope {#scope}

[?] Did they run `linper.sh`? And did they ever log out? I count everything written after the `curl` except cron, and look for the end of session 49.

```bash
awk '$3 > "06:39:39"' auth.log | grep -vc CRON
grep -c 'Session 49 logged out' auth.log
```

![Zero entries in both searches](/assets/img/brutus/open.webp "Evidence 9. No entry after the curl, and no logout.")

[-] The log does not show the script running. It does not show that it did not run either: `auth.log` records the commands of `sudo`, not whatever a user runs in their shell.

[+] Session 49 never closed. When the log was collected, the attacker was still connected.

## Timeline {#timeline}

All times are UTC, 6 March 2024.

| Time | Event | Evidence |
|---|---|---|
| 06:31:33 | First failure from `65.2.161.68` | [3](#evidence-3) |
| 06:31:40 | The tool finds the `root` password | [4](#evidence-4), [6](#evidence-6) |
| 06:32:45 | Manual login as `root`, session 37 | [5](#evidence-5), [6](#evidence-6) |
| 06:34:18 | New user `cyberjunkie` | [7](#evidence-7) |
| 06:35:15 | `cyberjunkie` joins the `sudo` group | [7](#evidence-7) |
| 06:37:35 | Login as `cyberjunkie`, session 49 | [5](#evidence-5), [6](#evidence-6) |
| 06:37:57 | `/etc/shadow` is read | [8](#evidence-8) |
| 06:39:38 | `curl` for `linper.sh` | [8](#evidence-8) |

## MITRE ATT&CK {#attack}

| Technique | What I saw |
|---|---|
| [T1110](https://attack.mitre.org/techniques/T1110/) Brute Force | 48 failures in 9 seconds |
| [T1078.003](https://attack.mitre.org/techniques/T1078/003/) Valid Accounts: Local Accounts | Login as `root` with the right password |
| [T1136.001](https://attack.mitre.org/techniques/T1136/001/) Create Account: Local Account | The user `cyberjunkie` |
| [T1098.007](https://attack.mitre.org/techniques/T1098/007/) Additional Local or Domain Groups | Added to the `sudo` group |
| [T1003.008](https://attack.mitre.org/techniques/T1003/008/) /etc/passwd and /etc/shadow | The `cat /etc/shadow` |
| [T1105](https://attack.mitre.org/techniques/T1105/) Ingress Tool Transfer | The `curl` for `linper.sh` |

## Detection {#detection}

[?] An alert on every failure would ring all day. What matters is a success from an IP that has just failed many times. I set the threshold at five.

```bash
awk '/Failed password/ {n[$(NF-3)]++}
/Accepted/ && n[$(NF-3)] >= 5 {print $3, $9, $(NF-3), n[$(NF-3)]}' auth.log
```

![Three alerts, all for 65.2.161.68](/assets/img/brutus/rule.webp "Evidence 10. Time, user, IP and how many failures came before.")

[+] The first alert fires at 06:31:40, almost three minutes before `cyberjunkie` was created. No false positive for `203.101.190.9`. In production the same rule goes into the SIEM, with a time window.

## Response {#response}

1. **Containment.** Cut the server off from the network without a reboot, because session 49 is active and memory is evidence.
2. **Eradication.** The attacker had `root`, and I do not know whether `linper.sh` ran. I rebuild the server from a clean image instead of cleaning it.
3. **Credentials.** New passwords for every account in `/etc/shadow`, and wherever else the same ones are used.
4. **Hardening.** `PermitRootLogin no` and `PasswordAuthentication no` in `sshd_config`, logins with keys only.
5. **Logging.** Ship the logs to another machine and add `auditd`, so that commands without `sudo` show up too.

**Limitations.** I have two logs, not the disk or the memory. Anyone with `root` can alter `wtmp` and `auth.log`. Here the two agree with each other, which makes them more reliable.

**References.** [Brutus on Hack The Box](https://app.hackthebox.com/sherlocks/Brutus), [utmp(5)](https://manpages.debian.org/trixie/manpages/utmp.5.en.html), [sshd_config(5)](https://man.openbsd.org/sshd_config), [linper](https://github.com/montysecurity/linper).
