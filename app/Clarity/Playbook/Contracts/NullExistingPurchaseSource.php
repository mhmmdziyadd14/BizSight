<?php

namespace App\Clarity\Playbook\Contracts;

use Illuminate\Contracts\Auth\Authenticatable;

/* Default until the existing order tables are audited: "unknown". No table name or column is guessed. */
class NullExistingPurchaseSource implements ExistingPurchaseSource
{
    public function grants(Authenticatable $user, string $product): ?bool
    {
        return null;
    }
}
