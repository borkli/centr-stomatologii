# Dent Centre WordPress Site

Client WordPress build for `Центр Стоматологии` in Kazan.

## Purpose

This project rewrites the old Tilda website into a dedicated WordPress site with updated visual design, new logo colors, real clinic content, promotion cards, services, doctors, contact links, and map.

## Local Runtime

- WordPress core: `local/wordpress`
- Theme source: `themes/freelance-kit`
- Current local URL: `http://localhost:8083`
- Default script port: `8082`; use `PORT=8083 ./scripts/start-local-wp.sh` for the current configured WordPress `home`/`siteurl`.
- Local database: `wp_freelance_kit_local`
- Local MySQL user: `root` with no password, created by Homebrew for local development
- PHP runtime used for WordPress work: `/opt/homebrew/opt/php@8.3/bin/php`

## Commands

```bash
./scripts/start-local-wp.sh
```

Open:

- Site: `http://localhost:8083`
- Admin: `http://localhost:8083/wp-admin`

Local admin account:

- Username: `admin`
- Password: `local-admin-12345`

These credentials are for the local development contour only.

## Current Home Page

The active front page uses:

- sticky client header with logo, navigation, phone, hours, VK, Facebook, and Instagram;
- static trust-first hero focused on the clinic, Kazan location, key treatment areas, and consultation CTA;
- patient entry cards for consultation, cleaning, and restoration/prosthetics;
- about section focused on diagnostics, treatment planning, and licensed clinic proof;
- installment treatment section;
- six patient-scenario service cards;
- four doctor cards with real staff photos from the old site assets;
- contact block with logo, phone, email, address, legal facts, booking action, and Yandex route link.
