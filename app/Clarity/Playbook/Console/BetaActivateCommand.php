<?php

namespace App\Clarity\Playbook\Console;

use App\Clarity\Playbook\Services\AccessResolver;
use Illuminate\Console\Command;
use RuntimeException;

/* php artisan clarity:beta-activate peserta@example.com [--date=2027-01-04] [--cohort=C1]
   Day 1 = --date (WIB, default: today in WIB). Access ends 23.59 WIB on day 7. One beta per account. */
class BetaActivateCommand extends Command
{
    use Users;

    protected $signature = 'clarity:beta-activate {email : login email or phone number} {--date=} {--cohort=}';

    protected $description = 'Activate the 7-day Founding Readers beta for an EXISTING account';

    public function handle(AccessResolver $access): int
    {
        $user = $this->findUser($this->argument('email'));
        if (! $user) {
            $this->error(($this->lookupError ?? 'no account').' (the participant must register first at /register)');

            return self::FAILURE;
        }
        $date = $this->option('date') ?: now($access->tz())->toDateString();
        try {
            $g = $access->activateBeta($user, $date, $this->option('cohort'));
        } catch (RuntimeException $e) {
            $this->error($e->getMessage());

            return self::FAILURE;
        }
        $st = $access->state($user, 'beta', $g->starts_at);
        $this->info('beta for '.$this->mask($this->argument('email'))." · day 1 $date · last day {$st['last_day']} 23.59 WIB");

        return self::SUCCESS;
    }
}
