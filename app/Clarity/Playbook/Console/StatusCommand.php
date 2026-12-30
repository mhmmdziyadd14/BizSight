<?php

namespace App\Clarity\Playbook\Console;

use App\Clarity\Playbook\Models\Grant;
use App\Clarity\Playbook\Services\AccessResolver;
use Illuminate\Console\Command;

/* php artisan clarity:playbook-status [email] */
class StatusCommand extends Command
{
    use Users;

    protected $signature = 'clarity:playbook-status {email? : login email or phone number}';

    protected $description = 'Show the gate state for one account, or grant counts';

    public function handle(AccessResolver $access): int
    {
        foreach (config('clarity_playbook.apps') as $key => $app) {
            $this->line("$key: ".($app['enabled'] ? 'ENABLED' : 'disabled').' · root '.(is_dir($app['root']) ? 'ok' : 'MISSING'));
        }
        if ($email = $this->argument('email')) {
            $user = $this->findUser($email);
            if (! $user) {
                $this->error($this->lookupError ?? 'no account');

                return self::FAILURE;
            }
            foreach (array_keys(config('clarity_playbook.apps')) as $key) {
                $this->line("$key → ".json_encode($access->state($user, $key)));
            }

            return self::SUCCESS;
        }
        foreach (['PWA_2027', 'BETA7'] as $p) {
            $this->line("$p grants: ".Grant::where('product', $p)->whereNull('revoked_at')->count().' live · '.Grant::where('product', $p)->whereNotNull('revoked_at')->count().' revoked');
        }

        return self::SUCCESS;
    }
}
