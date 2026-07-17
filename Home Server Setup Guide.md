# Home Server Setup Guide

## Hardware Assessment

**Old HP Laptop Specs:**
- CPU: i3 (6th/7th gen, dual-core, 4 threads)
- RAM: 4 GB
- Storage: ~500 GB SSD
- WiFi capable

**Capabilities & Limits:**
- Can comfortably run n8n + 2–4 small demo/test projects
- Good for low-traffic personal/demo use with a handful of test users
- NOT suitable for production traffic, heavy compute, or running databases locally
- 4GB RAM is the main bottleneck

## What is Swap & Why We Need It

Swap is disk space that Linux uses as emergency overflow when physical RAM fills up.

| Component | Analogy |
|-----------|---------|
| RAM | Your work desk — fast, but limited space |
| Swap | A storage cabinet — slow (disk speed), but spacious |

**Why it matters:** Without swap, if 4GB RAM fills up, the Linux kernel's OOM (Out-of-Memory) killer will kill a process — often the wrong one — causing unexpected crashes. With swap, the system gets sluggish instead of crashing, giving you time to fix the issue.

**Swap setup command:**
```bash
sudo fallocate -l 4G /swapfile
sudo chmod 600 /swapfile
sudo mkswap /swapfile
sudo swapon /swapfile
echo '/swapfile none swap sw 0 0' | sudo tee -a /etc/fstab
```

**Tradeoff:** SSDs make swap tolerable but it's still much slower than RAM. Ideally swap is never hit during normal use — it's a safety net for memory spikes.

## Architecture Overview

```
Internet User → https://myproject.yourdomain.com
                        │
                        ▼
               Cloudflare's Network (terminates HTTPS, has SSL cert)
                        │
            (encrypted tunnel, outbound-only — no open ports)
                        │
                        ▼
               cloudflared (running on your laptop)
                        │
                        ▼
               Nginx (on laptop, reads hostname)
                        │
            matches server_name, reverse proxies
                        │
                        ▼
               Your App → localhost:PORT
```

## How HTTPS Works (Automatic)

You don't need Certbot, Let's Encrypt, or any certificate management on your laptop.

- Cloudflare holds the SSL certificate for your domain
- Cloudflare terminates HTTPS at their edge — visitor sees a valid HTTPS connection
- Traffic between Cloudflare and your laptop travels through their encrypted tunnel (not public internet)
- `cloudflared` delivers plain HTTP to Nginx locally

**You just need to:**
1. Add your domain to Cloudflare DNS
2. Turn on **Proxy** (orange cloud icon) for the DNS record
3. Run `cloudflared tunnel` — Cloudflare auto-provisions a free SSL cert

## Estimated RAM Budget

| Component | Approx RAM Usage |
|-----------|-----------------|
| Ubuntu Server (headless, idle) | ~400–600 MB |
| Nginx | ~20–50 MB |
| Cloudflared tunnel | ~30–50 MB |
| Tailscale | ~15–30 MB |
| n8n (self-hosted) | ~300–500 MB (idle), more while executing |
| A small Node.js app | ~100–200 MB each |
| Swap buffer (recommended) | 2–4 GB configured |

**Typical idle usage:** ~1–1.3 GB for OS + tools + n8n
**Remaining for projects:** ~2.5 GB — enough for 2–3 small apps with light traffic

## Guidelines

### ✅ Do
- Self-host n8n for automation workflows
- Run 2–4 demo/portfolio projects (small Node/Express/Next.js apps)
- Keep databases in the cloud (Neon, Supabase) — let the DB live remotely
- Add a 4GB swapfile as a safety net

### ❌ Avoid
- Running a local database (Postgres, MySQL) — too RAM-hungry
- Real concurrent user traffic — this is for test/demo only
- Running too many heavy services at once (n8n + 4 apps + Ollama model etc.)
- Expecting this to serve production traffic (use a VPS/Hostinger for that)

## Recommended Upgrade

If this laptop's RAM is upgradeable (many 6th/7th gen i3 laptops use SO-DIMM RAM), bumping to 8GB (~₹1500–2500 in India) would roughly double your safe concurrent-app capacity.

## Step-by-Step Plan

1. Install Ubuntu Server (LTS) on the laptop
2. Initial setup: SSH, static IP, firewall (UFW)
3. Install Docker + Docker Compose
4. Install Nginx
5. Install and configure Cloudflare Tunnel (`cloudflared`)
6. Set up n8n via Docker
7. Wire Nginx `server_name` blocks to route each subdomain to the right local port
8. Attach custom domain via Cloudflare DNS
9. Connect from Mac over SSH using Tailscale (or local IP)
10. Deploy demo projects

---

## Step 1: Installing Ubuntu Server LTS (Replacing Windows 10)

### What You'll Need
- The HP laptop (has Windows 10, no important data)
- A Mac or another PC to create the bootable USB
- A USB drive (8GB+)
- WiFi or ethernet connection during install

### A. Create a Bootable USB Drive (from your Mac)

1. **Download Ubuntu Server LTS ISO**
   - Go to https://ubuntu.com/download/server
   - Download the latest **LTS** version (e.g., 24.04 LTS)
   - You'll get a `.iso` file (~2.6 GB)

2. **Find your USB drive identifier**
   ```bash
   # Insert the USB drive
   diskutil list
   ```
   Look for something like `/dev/disk2` (not `/dev/disk0` — that's your Mac's internal drive).
   Confirm by size. **Make absolutely sure you have the right disk.**

3. **Unmount the USB (don't eject it)**
   ```bash
   diskutil unmountDisk /dev/disk2
   ```

4. **Write the ISO to the USB**
   ```bash
   sudo dd if=/path/to/ubuntu-24.04-live-server-amd64.iso of=/dev/disk2 bs=4m status=progress
   ```
   - `if=` is the path to your downloaded ISO
   - `of=` is your USB device (no number suffix — use `/dev/disk2`, not `/dev/disk2s1`)
   - `bs=4m` writes in 4MB chunks (faster)
   - `status=progress` shows progress (it takes ~2-4 minutes)

   This command overwrites everything on the USB. Double-check the device name before running.

5. **Safely eject the USB**
   ```bash
   sudo diskutil eject /dev/disk2
   ```

### B. Boot the HP Laptop from USB

1. **Plug the USB into the HP laptop**
2. **Enter the boot menu** — during the HP logo screen, press **F9** repeatedly (or **Esc** then **F9** on some models). Alternative keys to try: F12, F10, or Esc.
3. **Select the USB drive** from the boot menu and press Enter
4. If you see **"Try Ubuntu"** vs **"Install Ubuntu"** — choose **Install Ubuntu**

> **If the laptop boots back into Windows instead:**
> - Restart and try a different F-key (HP varies by model year)
> - Or go into **BIOS Setup** (F10 at boot) → **Boot Options** → move **USB Boot** to the top
> - On some HPs, you also need to disable **Secure Boot** in the BIOS Security tab

### C. Ubuntu Server Installer Walkthrough

The installer is text-based (not a graphical UI). You'll see a series of screens:

1. **Language** — English (or your preference)
2. **Keyboard layout** — keep default (English US) or choose your own
3. **Network connections** — This is important:
   - If using **ethernet** (recommended for a server): it should auto-detect via DHCP
   - If using **WiFi**: select your WiFi network, enter the password
   - The installer will show the IP address assigned. **Write this down** — you'll need it for SSH later.
4. **Configure proxy** — leave blank (unless your network requires one)
5. **Configure Ubuntu archive mirror** — keep the default
6. **Storage configuration** — **THIS IS WHERE WINDOWS GETS WIPED:**
   - Select **"Use an entire disk"**
   - Select your SSD (likely `/dev/sda`)
   - It will warn "THIS WILL ERASE ALL DATA" — confirm
   - Leave the partition scheme as default (it auto-creates `/`, `/home`, swap, etc.)
7. **Profile setup** — fill in:
   - **Your name:** (e.g., your name)
   - **Your server's name:** (e.g., `homeserver` — this is the hostname)
   - **Pick a username:** (e.g., `shubham` — this is your admin user)
   - **Password:** strong password you'll remember
8. **SSH Setup** — **IMPORTANT: Check the box** for **"Install OpenSSH server"**
   - This is how you'll connect from your Mac later without a monitor/keyboard
9. **Featured Server Snaps** — uncheck everything (don't install Docker here; we'll install it manually later)
10. **Install** — the installer runs. It takes ~10-20 minutes depending on the SSD speed.
11. **Reboot** — when prompted, remove the USB drive and press Enter

### D. First Boot & Verification

After reboot, you'll see the Ubuntu Server login prompt:

```bash
Ubuntu 24.04 LTS homeserver tty1
homeserver login: _
```

1. **Log in** with the username and password you created
2. **Check the IP address** (in case you didn't write it down):
   ```bash
   ip a
   ```
   Look for `inet` under your network interface (usually `wlp2s0` for WiFi or `enp1s0` for ethernet). It should be something like `192.168.1.xxx`.

3. **Test SSH from your Mac:**
   ```bash
   ssh shubham@192.168.1.xxx
   ```
   (Replace with your actual username and IP)
   - Type `yes` to accept the fingerprint
   - Enter your password
   - You should now be at the Ubuntu terminal on your laptop, from your Mac

> **If SSH doesn't work:** Your laptop may have a firewall blocking it. On the laptop itself, run:
> ```bash
> sudo ufw allow OpenSSH
> sudo ufw enable
> ```

### E. What Happens to Windows 10

Once you select **"Use an entire disk"** in the Ubuntu installer, it overwrites the entire SSD — Windows 10, all files, partitions, everything is gone. Only Ubuntu remains.

If you ever want Windows 10 back, you'd need a Windows 10/11 ISO and a new product key (though the Windows license is usually tied to the HP motherboard and will reactivate automatically).

### F. Post-Install Checklist

Once you can SSH in from your Mac, you're ready for Step 2:

- [ ] SSH into laptop from Mac — working
- [ ] `ping google.com` — internet connected
- [ ] `sudo apt update && sudo apt upgrade -y` — system updated
- [ ] `sudo ufw allow OpenSSH && sudo ufw enable` — firewall on, SSH allowed
- [ ] `free -h` — confirm RAM + swap status

When all checked, move to installing Docker.

---

*Captured from conversation with opencode on 2026-07-17*
