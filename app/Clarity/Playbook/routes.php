<?php

use App\Clarity\Playbook\Http\GateController;
use Illuminate\Support\Facades\Route;

Route::middleware('web')->group(function () {
    foreach (config('clarity_playbook.apps', []) as $key => $app) {
        if (! $app['enabled']) {
            continue;
        }
        $p = $app['prefix'];
        Route::get("/$p", [GateController::class, 'entry'])->name("clarity.$key.entry");
        // public install files: explicit URIs (Laravel keeps one route per URI, so they must differ from the catch-all)
        Route::get("/$p/manifest.webmanifest", [GateController::class, 'publicFile'])->name("clarity.$key.manifest");
        Route::get("/$p/icons/{file}", [GateController::class, 'publicFile'])->where('file', '[A-Za-z0-9._-]+')->name("clarity.$key.icons");
        Route::get("/$p/vendor/icons/{file}", [GateController::class, 'publicFile'])->where('file', '[A-Za-z0-9._-]+')->name("clarity.$key.vicons");
        if ($key === 'beta') {
            Route::get("/$p/access.json", [GateController::class, 'access'])->middleware('auth')->name("clarity.$key.access");
        }
        if ($key === 'playbook') {
            Route::get("/$p/bundle.json", [GateController::class, 'bundle'])->middleware('auth')->name("clarity.$key.bundle");
            Route::get("/$p/account.json", [GateController::class, 'account'])->middleware('auth')->name("clarity.$key.account");
        }
        $mw = ['auth'];
        if ($t = config('clarity_playbook.throttle')) {
            $mw[] = 'throttle:'.$t;
        }
        Route::get("/$p/{path}", [GateController::class, 'serve'])->where('path', '.+')->middleware($mw)->name("clarity.$key.file");
    }
});
