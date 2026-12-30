<?php

namespace App\Clarity\Playbook\Console;

use App\Clarity\Playbook\Services\AccessResolver;
use Illuminate\Console\Command;

/* php artisan clarity:playbook-revoke someone@example.com --product=BETA7|PWA_2027 [--force] */
class RevokeCommand extends Command
{
    use Users;

    protected $signature = 'clarity:playbook-revoke {email : login email or phone number} {--product=} {--force}';

    protected $description = 'Revoke grants made by this module (does not touch orders or store data)';

    public function handle(AccessResolver $access): int
    {
        $product = $this->option('product');
        if (! in_array($product, ['BETA7', 'PWA_2027'], true)) {
            $this->error('--product must be BETA7 or PWA_2027');

            return self::FAILURE;
        }
        $user = $this->findUser($this->argument('email'));
        if (! $user) {
            $this->error($this->lookupError ?? 'no account');

            return self::FAILURE;
        }
        if (! $this->option('force') && ! $this->confirm("Revoke $product for ".$this->mask($this->argument('email')).'?')) {
            return self::FAILURE;
        }
        $this->info('revoked rows: '.$access->revoke($user, $product));

        return self::SUCCESS;
    }
}
