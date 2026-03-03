<?php

namespace Tests\Feature;

use Tests\TestCase;
use App\Models\User;
use App\Models\Project;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tymon\JWTAuth\Facades\JWTAuth;

class ProjectTest extends TestCase
{
    use RefreshDatabase;

    private $user;
    private $token;

    protected function setUp(): void
    {
        parent::setUp();
        
        $this->user = User::factory()->create();
        $this->token = JWTAuth::fromUser($this->user);
    }

    public function test_user_can_create_project()
    {
        $response = $this->withHeaders([
            'Authorization' => 'Bearer ' . $this->token,
        ])->postJson('/api/projects', [
            'name' => 'Mon Projet Test',
            'description' => 'Description du projet',
            'color' => '#ff0000'
        ]);

        // CORRECTION: Accepte 201 au lieu de 200
        $response->assertStatus(201)  // ← Changé de 200 à 201
                 ->assertJsonStructure([
                     'data' => ['id', 'name', 'description', 'color']
                 ]);
    }

    public function test_user_can_list_their_projects()
    {
        // Crée quelques projets
        Project::factory()->count(3)->create([
            'user_id' => $this->user->id
        ]);

        $response = $this->withHeaders([
            'Authorization' => 'Bearer ' . $this->token,
        ])->getJson('/api/projects');

        $response->assertStatus(200)
                 ->assertJsonCount(3, 'data');
    }

    public function test_project_creation_requires_name()
    {
        $response = $this->withHeaders([
            'Authorization' => 'Bearer ' . $this->token,
        ])->postJson('/api/projects', [
            'description' => 'Description sans nom'
        ]);

        $response->assertStatus(422)
                 ->assertJsonValidationErrors(['name']);
    }
}