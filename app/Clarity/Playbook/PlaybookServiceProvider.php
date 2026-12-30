<?php

namespace App\Clarity\Playbook;

use App\Clarity\Playbook\Console\BetaActivateCommand;
use App\Clarity\Playbook\Console\GrantCommand;
use App\Clarity\Playbook\Console\RevokeCommand;
use App\Clarity\Playbook\Console\StatusCommand;
use App\Clarity\Playbook\Contracts\ExistingPurchaseSource;
use App\Clarity\Playbook\Contracts\NullExistingPurchaseSource;
use Illuminate\Support\ServiceProvider;

/*
 * Register once:
 *   Laravel 11+ : add App\Clarity\Playbook\PlaybookServiceProvider::class to bootstrap/providers.php
 *   Laravel 10  : add it to the 'providers' array in config/app.php
 * Routes exist only for apps whose .env flag is true.
 */
class PlaybookServiceProvider extends ServiceProvider
{
    public function register(): void
    {
        $this->app->bind(ExistingPurchaseSource::class, fn ($app) => $app->make(config('clarity_playbook.existing_source') ?: NullExistingPurchaseSource::class));
    }

    public function boot(): void
    {
        if ($this->app->runningInConsole()) {
            $this->commands([GrantCommand::class, BetaActivateCommand::class, RevokeCommand::class, StatusCommand::class]);
        }
        if (is_array(config('clarity_playbook.apps')) && ! $this->app->routesAreCached()) {
            require __DIR__.'/routes.php';
        }
    }
}
