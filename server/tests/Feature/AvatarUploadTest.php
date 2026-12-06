<?php

namespace Tests\Feature;

use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Tests\TestCase;

class AvatarUploadTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();

        Storage::fake('local');
    }

    public function test_user_can_upload_a_valid_avatar(): void
    {
        $user = User::factory()->create();

        $response = $this->actingAs($user)->postJson(
            '/api/profile/avatar',
            [
                'avatar' => UploadedFile::fake()->image('avatar.jpg'),
            ]
        );

        $response
            ->assertCreated()
            ->assertJsonPath(
                'message',
                'Avatar uploaded successfully.'
            );

        $user->refresh();

        $this->assertNotNull($user->avatar);

        $this->assertStringEndsWith(
            '.jpg',
            $user->avatar
        );

        $this->assertTrue(
            Storage::disk('local')->exists($user->avatar)
        );
    }


    public function test_php_file_renamed_as_jpg_is_rejected(): void
    {
        $user = User::factory()->create();

        $response = $this->actingAs($user)->postJson(
            '/api/profile/avatar',
            [
                'avatar' => UploadedFile::fake()->createWithContent(
                    'malicious.jpg',
                    '<?php echo "Hacked"; ?>'
                ),
            ]
        );

        $response
            ->assertUnprocessable()
            ->assertJsonValidationErrors('avatar');

        $this->assertNull(
            $user->fresh()->avatar
        );

        $this->assertDatabaseMissing('users', [
            'id' => $user->id,
            'avatar' => 'malicious.jpg',
        ]);
    }


    public function test_php_code_appended_to_a_valid_image_is_removed(): void
    {
        $user = User::factory()->create();

        $image = UploadedFile::fake()->image('avatar.jpg');

        $imageContents = file_get_contents(
            $image->getRealPath()
        );

        $imageWithPayload = $imageContents . '<?php echo "Hacked"; ?>';

        $response = $this->actingAs($user)->postJson(
            '/api/profile/avatar',
            [
                'avatar' => UploadedFile::fake()->createWithContent(
                    'avatar.jpg',
                    $imageWithPayload
                ),
            ]
        );

        $response
            ->assertCreated()
            ->assertJsonPath(
                'message',
                'Avatar uploaded successfully.'
            );

        $user->refresh();

        $this->assertNotNull($user->avatar);

        $this->assertTrue(
            Storage::disk('local')->exists($user->avatar)
        );

        $storedContents = Storage::disk('local')->get(
            $user->avatar
        );

        $this->assertStringNotContainsString(
            '<?php',
            $storedContents
        );

        $this->assertStringStartsWith(
            "\xFF\xD8\xFF",
            $storedContents
        );
    }


    public function test_guest_cannot_upload_an_avatar(): void
    {
        $this->postJson('/api/profile/avatar', [
            'avatar' => UploadedFile::fake()->image('avatar.jpg'),
        ])->assertUnauthorized();
    }
}
