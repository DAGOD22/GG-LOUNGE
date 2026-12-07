# Deploying GG-Lounge on Oracle Cloud — free forever, entire app

This is the setup that gives you **all 242 games, the Wisp/Ultraviolet proxy, accounts,
leaderboard, saves, chat and GG-GPT** for **$0/month, permanently** — with no bandwidth
meter to run over.

Vercel paused you because 3.3 GB of self-hosted games moved through a metered CDN.
Oracle's Always Free tier does not meter egress at your scale (10 TB/month, free for the
life of the account), and because it is a real VM rather than a serverless platform,
WebSockets actually work.

| Spec | Amount | Why it matters here |
|---|---|---|
| ARM CPU (Ampere A1) | 2 OCPU | Build + serve, with room to spare |
| RAM | 12 GB | `next build` on this repo needs ~4 GB |
| Disk | 200 GB | 3.3 GB games + repo + node_modules ≈ 12 GB |
| Egress | 10 TB/month | Your whole problem on Vercel |
| Lifespan | Life of the account | Not a 30-day trial |

---

## Before you start: two honest warnings

1. **Oracle reclaims idle instances.** A VM whose 95th-percentile CPU, network *and*
   memory usage all stay under 20% for 7 days may be reclaimed. GG-Lounge serving real
   visitors stays well clear of that. A site with zero traffic might not.
2. **A card is required at signup** for identity verification (not charged). Oracle
   rejects prepaid and single-use cards. This is Oracle's rule, not something the
   installer can avoid.

If those are acceptable, this is the best free home for the app that exists.

---

## Step 1 — Create the VM (10 minutes)

1. Sign up at <https://signup.oraclecloud.com>.
   **Pick a home region near Adelaide** — Sydney, Melbourne, or Singapore. Always Free
   resources only exist in your home region and it cannot be changed later.
2. Console → **Compute → Instances → Create instance**.
3. Set:
   - **Image:** Canonical Ubuntu 24.04
   - **Shape:** `VM.Standard.A1.Flex`
   - **OCPUs:** `2` · **Memory:** `12 GB`
   - Make sure **"Always Free-eligible"** is shown.
4. Download the **SSH private key** when prompted. You need it and cannot get it later.
5. Create. Wait for the instance to show **Running**, and copy its **Public IP**.

> **"Out of host capacity"** on an ARM shape is common and temporary. Try another
> availability domain, or retry in a few hours.

## Step 2 — Open the firewall (2 minutes)

The VM has its own firewall *and* Oracle has a cloud firewall. Both must allow traffic.

Console → **Networking → Virtual Cloud Networks** → your VCN → **Security Lists** →
**Default Security List** → **Add Ingress Rules**:

| Stateless | Source | Protocol | Destination Port |
|---|---|---|---|
| No | `0.0.0.0/0` | TCP | `80` |
| No | `0.0.0.0/0` | TCP | `443` |

## Step 3 — Run the installer (5 minutes of waiting)

SSH in, using the key from step 1:

```bash
chmod 600 ~/Downloads/ssh-key-*.key
ssh -i ~/Downloads/ssh-key-*.key ubuntu@YOUR_VM_IP
```

Then run:

```bash
curl -fsSL https://raw.githubusercontent.com/DAGOD22/GG-LOUNGE/arena/f47e206b-gg-lounge/deploy/oracle/install.sh | bash
```

It installs Node 22, clones the repo, builds it, sets up systemd and configures Caddy.
The build takes 5–15 minutes on a 2-OCPU ARM VM — that is normal, not a hang.

When it finishes it prints your URL and an **admin password**.

## Step 4 — Get a real HTTPS URL (5 minutes)

The site works over plain HTTP immediately, but **service workers and the proxy require
HTTPS**. A free subdomain is enough.

1. Go to <https://www.duckdns.org>, sign in, create a subdomain (e.g. `gg-lounge`),
   and set its IP to your VM's public IP.
2. Re-run the installer with the domain so Caddy can fetch a certificate:

```bash
cd ~/gg-lounge
bash deploy/oracle/install.sh gg-lounge.duckdns.org
```

Your URL is now **`https://gg-lounge.duckdns.org`** — free forever, unlimited traffic
at any realistic scale, and the full app.

> Want `gglounge.com` instead? Buy any domain and point an `A` record at the VM IP.
> DuckDNS is just the zero-cost option.

## Step 5 — Secure it (2 minutes)

```bash
nano ~/gg-lounge/.env.local     # change ADMIN_PASSWORD
sudo systemctl restart gg-lounge
```

---

## Running it

| Task | Command |
|---|---|
| Status | `sudo systemctl status gg-lounge` |
| Live logs | `sudo journalctl -u gg-lounge -f` |
| Restart | `sudo systemctl restart gg-lounge` |
| Update | `cd ~/gg-lounge && git pull && npm install && npm run build && sudo systemctl restart gg-lounge` |

## Adding Postgres (optional)

Without a database the app uses a JSON store at `~/.gg-lounge/.data/` — fine for a
single VM, and it survives restarts. For proper backups and concurrent writes, install
Postgres on the same VM:

```bash
sudo apt install -y postgresql
sudo -u postgres createuser --pwprompt gglounge
sudo -u postgres createdb -O gglounge gg_lounge
# then add to .env.local:
#   DATABASE_URL=postgresql://gglounge:YOUR_PASS@localhost:5432/gg_lounge
sudo systemctl restart gg-lounge
```

Schema is created automatically on first boot.

## Why not Cloudflare Pages / GitHub Pages / Netlify

Measured against this repo, not guessed:

| Host | Blocks the full app |
|---|---|
| **Cloudflare Pages** | 20,000-file limit (repo has 23,758), 25 MiB per file (12 files exceed it), **and** a 10 ms CPU cap that cannot run the Wisp TCP relay at all |
| **GitHub Pages** | 1 GB site limit; static files only, so no API routes, no database, no WebSockets. 3.3 GB cannot fit |
| **Netlify** (post-Sept 2025 free) | 300 credits/month ≈ **15 GB bandwidth total** — a stricter version of the limit that paused you |
| **Render / Railway / Koyeb / Fly** | Free tiers sleep after 15 min–1 h (60 s cold start), cap bandwidth at 5 GB, expire Postgres after 30 days, or now require a card with a $29 hold |

Oracle is the only option that is free, permanent, and runs the unmodified app.

## Troubleshooting

**Caddy has no certificate.** The domain does not point at the VM yet, or port 80 is
still closed. Verify with `dig +short yourname.duckdns.org` (should print the VM IP),
fix DNS, then `sudo systemctl reload caddy`.

**Site times out from a browser but works with `curl localhost:3000`.** The Oracle VCN
ingress rules from step 2 are missing.

**Build killed partway through.** Out of memory. Confirm swap is active with
`swapon --show`; the installer adds 4 GB automatically when RAM is under 4 GB.

**Games 404 after a fresh clone.** `npm run build` runs `scripts/audit-games.mjs`
against `public/games`; make sure the clone completed (3.3 GB) before building.
