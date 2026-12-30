<?php

namespace App\Clarity\Playbook\Console;

use App\Clarity\Playbook\Services\AccessResolver;
use Illuminate\Console\Command;

/* php artisan clarity:playbook-grant buyer@example.com [--note=...]
   php artisan clarity:playbook-grant 0857-1234-5678
   php artisan clarity:playbook-grant --csv=pwa_buyers.csv [--dry-run]
     CSV: a header row with a column email and/or phone (also: no_hp, hp, whatsapp, wa, telepon, phone_number);
     per row the email is used, else the phone. Without a header: any valid email cell, else a cell that starts
     with 0, 62 or +62 and is a valid mobile number. */
class GrantCommand extends Command
{
    use Users;

    protected $signature = 'clarity:playbook-grant {email? : login email or phone number} {--csv=} {--note=} {--dry-run}';

    protected $description = 'Give an EXISTING account Interactive Playbook (PWA_2027) access with no end date';

    public function handle(AccessResolver $access): int
    {
        $emails = $this->option('csv') ? $this->csvEmails($this->option('csv')) : array_filter([$this->argument('email')]);
        if (! $emails) {
            $this->error('Give an email, a phone number or --csv=path');

            return self::FAILURE;
        }
        $done = $missing = 0;
        foreach ($emails as $email) {
            $user = $this->findUser($email);
            if (! $user) {
                $missing++;
                $this->warn($this->mask($email).': '.($this->lookupError ?? 'no account'));
                continue;
            }
            if (! $this->option('dry-run')) {
                $access->grantPlaybook($user, $this->option('note'), $this->option('csv') ? 'csv' : 'manual');
            }
            $done++;
        }
        $this->info(($this->option('dry-run') ? '[dry-run] would grant ' : 'granted ')."$done · accounts not found $missing");

        return self::SUCCESS;
    }

    private function csvEmails(string $path): array
    {
        $full = str_starts_with($path, '/') ? $path : base_path($path);
        if (! is_readable($full)) {
            $this->error('cannot read csv');

            return [];
        }
        $rows = array_map('str_getcsv', file($full, FILE_IGNORE_NEW_LINES | FILE_SKIP_EMPTY_LINES));
        $head = array_map(fn ($h) => strtolower(trim((string) $h)), $rows[0] ?? []);
        $emailCols = array_keys(array_intersect($head, ['email', 'e-mail', 'mail']));
        $phoneCols = array_keys(array_intersect($head, ['phone', 'phone_number', 'no_hp', 'nohp', 'hp', 'whatsapp', 'wa', 'telepon', 'telp', 'mobile']));
        $hasHeader = $emailCols || $phoneCols;
        $out = [];
        foreach ($hasHeader ? array_slice($rows, 1) : $rows as $row) {
            $row = array_map(fn ($c) => trim((string) $c), $row);
            $pick = null;
            foreach ($hasHeader ? array_intersect_key($row, array_flip($emailCols)) : $row as $c) {
                if (filter_var($c, FILTER_VALIDATE_EMAIL)) {
                    $pick = $c;
                    break;
                }
            }
            if ($pick === null) {
                foreach ($hasHeader ? array_intersect_key($row, array_flip($phoneCols)) : $row as $c) {
                    if (($hasHeader || preg_match('/^\s*(\+?62|0)/', $c)) && static::nationalPhone($c) !== null) {
                        $pick = $c;
                        break;
                    }
                }
            }
            if ($pick !== null) {
                $key = str_contains($pick, '@') ? strtolower($pick) : 'p'.static::nationalPhone($pick);
                $out[$key] = $pick;
            }
        }

        return array_values($out);
    }
}
