<?php

namespace Database\Factories;

use App\Models\Task;
use App\Models\Project;
use Illuminate\Database\Eloquent\Factories\Factory;

class TaskFactory extends Factory
{
    protected $model = Task::class;

    public function definition(): array
    {
        return [
            'title' => $this->faker->sentence(4),
            'description' => $this->faker->paragraph(),
            'status' => $this->faker->randomElement(['à faire', 'en cours', 'terminé']),
            'priority' => $this->faker->randomElement(['basse', 'moyenne', 'haute']),
            'project_id' => Project::factory()
        ];
    }
}