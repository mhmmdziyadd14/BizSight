<?php

/*
 * Clarity Playbook Gate: serves the Interactive Playbook and the 7-Day Beta from Laravel storage
 * at https://claritylab.id/playbook/ and https://claritylab.id/playbook-beta/ behind the existing login.
 *
 * Both apps are OFF until the flags are set in .env. With the flags off, the routes do not exist and the
 * site behaves exactly as today (404 for both paths).
 * This module only ADDS one table (clarity_playbook_grants). It does not read or change orders, products,
 * checkout or the Scalev integration.
 */

return [

    'apps' => [
        'playbook' => [
            'enabled' => (bool) env('CLARITY_PLAYBOOK_ENABLED', true),
            'prefix' => 'playbook',
            'root' => env('CLARITY_PLAYBOOK_ROOT', storage_path('app/clarity/playbook')),
            'product' => 'PWA_2027',
            'entry' => 'index.html',
            'name' => 'Interactive Playbook 2027',
        ],
        'beta' => [
            'enabled' => (bool) env('CLARITY_BETA7_ENABLED', true),
            'prefix' => 'playbook-beta',
            'root' => env('CLARITY_BETA7_ROOT', storage_path('app/clarity/playbook-beta')),
            'product' => 'BETA7',
            'entry' => 'index.html',
            'name' => '7-Day Founding Readers Beta',
            'window_days' => 7,
            // After the window: the participant may still open the app shell to export their own outputs.
            // Lesson text is replaced by a stub (content.mjs → content.expired.mjs); sw.js is not served.
            'expired_allow' => ['index.html', 'beta.js', 'beta.css', 'calc-beta.mjs', 'content.mjs', 'manifest.webmanifest', 'vendor/*'],
            'expired_map' => ['content.mjs' => 'content.expired.mjs'],
            // Tool links shown to ACTIVE beta participants only. Empty = buttons stay disabled.
            'tools' => [
                'vcp' => env('CLARITY_BETA7_TOOL_VCP'),
                'pcc' => env('CLARITY_BETA7_TOOL_PCC'),
                'de' => env('CLARITY_BETA7_TOOL_DE'),
            ],
        ],
    ],

    // Served without login so that browsers can install the PWA: manifest.webmanifest, icons/*, vendor/icons/*
    // (no paid content). Everything else needs login + entitlement.

    // Phone lookup for the artisan commands (give access by phone number instead of email).
    // Column of the EXISTING users table that holds the phone number. Empty = try the guesses below in order.
    // Read-only: the module never writes to the users table.
    'phone_column' => env('CLARITY_USER_PHONE_COLUMN'),
    'phone_column_guesses' => ['phone', 'phone_number', 'no_hp', 'nohp', 'whatsapp', 'no_wa', 'wa', 'mobile', 'telepon', 'hp'],

    'timezone' => 'Asia/Jakarta',

    // Bridge to purchases the existing claritylab.id store already records (DL-038). Not written yet:
    // the existing order/product tables have not been audited. Until then only rows in
    // clarity_playbook_grants give access. Replace with an adapter class after the read-only source audit.
    'existing_source' => App\Clarity\Playbook\Contracts\NullExistingPurchaseSource::class,

    'account_url' => env('CLARITY_ACCOUNT_URL', '/dashboard'),
    'support_wa' => '0857-9724-5448',
    // Optional rate limit on gated files, e.g. '1200,1'. Off by default: guests are already stopped by 'auth',
    // and a limiter writes to the cache store on every file request (a PWA install fetches 60+ files at once).
    'throttle' => env('CLARITY_PLAYBOOK_THROTTLE'),
];
