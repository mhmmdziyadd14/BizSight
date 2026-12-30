<?php

namespace App\Clarity\Playbook\Contracts;

use Illuminate\Contracts\Auth\Authenticatable;

/*
 * Answers whether the EXISTING claritylab.id store (account cart → Scalev payment, DL-038) already
 * gives this user the product. true = yes, false = no, null = unknown.
 * The gate only ever adds access through this; it never removes anything the store grants.
 */
interface ExistingPurchaseSource
{
    public function grants(Authenticatable $user, string $product): ?bool;
}
