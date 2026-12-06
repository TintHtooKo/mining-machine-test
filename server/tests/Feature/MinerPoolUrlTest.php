<?php

namespace Tests\Feature;

use App\Models\Miner;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class MinerPoolUrlTest extends TestCase
{
    use RefreshDatabase;

    public function test_user_can_update_their_own_miner_pool_url(): void
    {
        $user = User::factory()->create();
        $miner = $this->createMiner($user);

        $response = $this->actingAs($user)->patchJson(
            "/api/miners/{$miner->id}",
            [
                'pool_url' => 'stratum+ssl://new-pool.example:443',
            ],
        );

        $response
            ->assertOk()
            ->assertJsonFragment([
                'pool_url' => 'stratum+ssl://new-pool.example:443',
            ]);

        $this->assertDatabaseHas('miners', [
            'id' => $miner->id,
            'user_id' => $user->id,
            'pool_url' => 'stratum+ssl://new-pool.example:443',
        ]);
    }

    public function test_user_cannot_update_another_users_miner(): void
    {
        $owner = User::factory()->create();
        $otherUser = User::factory()->create();
        $miner = $this->createMiner($owner);

        $this
            ->actingAs($otherUser)
            ->patchJson("/api/miners/{$miner->id}", [
                'pool_url' => 'stratum+ssl://attacker.example:443',
            ])
            ->assertNotFound();

        $this->assertDatabaseHas('miners', [
            'id' => $miner->id,
            'user_id' => $owner->id,
            'pool_url' => 'stratum+tcp://old-pool.example:3333',
        ]);

        $this->assertDatabaseMissing('miner_pool_url_audits', [
            'miner_id' => $miner->id,
            'new_pool_url' => 'stratum+ssl://attacker.example:443',
        ]);
    }

    public function test_invalid_pool_url_is_rejected(): void
    {
        $user = User::factory()->create();
        $miner = $this->createMiner($user);

        $this
            ->actingAs($user)
            ->patchJson("/api/miners/{$miner->id}", [
                'pool_url' => 'https://not-a-stratum-pool.example',
            ])
            ->assertUnprocessable()
            ->assertJsonValidationErrors('pool_url');

        $this->assertDatabaseHas('miners', [
            'id' => $miner->id,
            'pool_url' => 'stratum+tcp://old-pool.example:3333',
        ]);
    }

    public function test_pool_url_update_creates_an_audit_record(): void
    {
        $user = User::factory()->create();
        $miner = $this->createMiner($user);

        $this
            ->actingAs($user)
            ->patchJson("/api/miners/{$miner->id}", [
                'pool_url' => 'stratum+ssl://new-pool.example:443',
            ])
            ->assertOk();

        $this->assertDatabaseHas('miner_pool_url_audits', [
            'user_id' => $user->id,
            'miner_id' => $miner->id,
            'old_pool_url' => 'stratum+tcp://old-pool.example:3333',
            'new_pool_url' => 'stratum+ssl://new-pool.example:443',
            'ip_address' => '127.0.0.1',
        ]);
    }

    public function test_pool_url_update_is_rate_limited(): void
    {
        $user = User::factory()->create();
        $miner = $this->createMiner($user);

        for ($i = 0; $i < 5; $i++) {
            $this
                ->actingAs($user)
                ->patchJson("/api/miners/{$miner->id}", [
                    'pool_url' => "stratum+tcp://pool{$i}.example:3333",
                ])
                ->assertOk();
        }

        $this
            ->actingAs($user)
            ->patchJson("/api/miners/{$miner->id}", [
                'pool_url' => 'stratum+tcp://sixth-pool.example:3333',
            ])
            ->assertTooManyRequests();
    }

    private function createMiner(User $user): Miner
    {
        return $user->miners()->create([
            'name' => 'Test Miner',
            'ip_address' => '192.168.1.10',
            'pool_url' => 'stratum+tcp://old-pool.example:3333',
            'worker' => 'worker-01',
        ]);
    }
}