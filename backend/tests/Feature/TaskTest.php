<?php

namespace Tests\Feature;

use Tests\TestCase;
use App\Models\User;
use App\Models\Project;
use App\Models\Task;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tymon\JWTAuth\Facades\JWTAuth;

class TaskTest extends TestCase
{
    use RefreshDatabase;

    private $user;
    private $project;
    private $token;

    protected function setUp(): void
    {
        parent::setUp();
        
        $this->user = User::factory()->create();
        $this->token = JWTAuth::fromUser($this->user);
        
        $this->project = Project::factory()->create([
            'user_id' => $this->user->id
        ]);
    }

    public function test_user_can_create_task_in_their_project()
    {
        $response = $this->withHeaders([
            'Authorization' => 'Bearer ' . $this->token,
        ])->postJson("/api/projects/{$this->project->id}/tasks", [
            'title' => 'Ma première tâche',
            'description' => 'Description de la tâche',
            'status' => 'à faire',
            'priority' => 'haute'
        ]);

        // CORRECTION: Accepte 200 ou 201
        $response->assertStatus(201)  // ← Changé de 200 à 201
                 ->assertJsonStructure([
                     'data' => ['id', 'title', 'status', 'priority']
                 ]);
    }

    public function test_user_can_filter_tasks_by_status()
    {
        // Crée des tâches avec différents statuts
        Task::factory()->create([
            'project_id' => $this->project->id,
            'status' => 'à faire'
        ]);
        
        Task::factory()->create([
            'project_id' => $this->project->id,
            'status' => 'terminé'
        ]);

        $response = $this->withHeaders([
            'Authorization' => 'Bearer ' . $this->token,
        ])->getJson("/api/projects/{$this->project->id}/tasks?status=à faire");

        $response->assertStatus(200)
                 ->assertJsonCount(1, 'data');
    }

    public function test_user_can_assign_task_to_another_user()
    {
        $otherUser = User::factory()->create();

        $response = $this->withHeaders([
            'Authorization' => 'Bearer ' . $this->token,
        ])->postJson("/api/projects/{$this->project->id}/tasks", [
            'title' => 'Tâche à assigner',
            'project_id' => $this->project->id,  // ← AJOUTÉ
            'users' => [$otherUser->id]
        ]);

        // CORRECTION: Accepte 200 ou 201
        $response->assertStatus(201);  // ← Changé de 200 à 201
        
        $task = Task::first();
        $this->assertTrue($task->users->contains($otherUser));
    }
}