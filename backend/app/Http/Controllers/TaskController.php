<?php

namespace App\Http\Controllers;

use App\Models\Task;
use App\Models\Project;
use App\Http\Requests\StoreTaskRequest;
use App\Http\Requests\UpdateTaskRequest;
use App\Http\Resources\TaskResource;
use App\Http\Resources\TaskCollection;
use Illuminate\Support\Facades\Auth;
use Illuminate\Http\Request;

class TaskController extends Controller
{
    /**
     * Liste les tâches d'un projet avec filtres optionnels
     */
    public function index(Request $request, Project $project)
    {
        // Vérifie que l'utilisateur est propriétaire du projet
        if ($project->user_id !== Auth::id()) {
            return response()->json(['error' => 'Non autorisé'], 403);
        }

        $tasks = $project->tasks();

        // Filtre par statut
        if ($request->has('status')) {
            $tasks->where('status', $request->status);
        }

        // Filtre par priorité
        if ($request->has('priority')) {
            $tasks->where('priority', $request->priority);
        }

        return new TaskCollection($tasks->with('users')->latest()->get());
    }

    /**
     * Crée une nouvelle tâche
     */
    public function store(StoreTaskRequest $request, Project $project)
    {
        if ($project->user_id !== Auth::id()) {
            return response()->json(['error' => 'Non autorisé'], 403);
        }

        $task = Task::create([
            'title' => $request->title,
            'description' => $request->description,
            'status' => $request->status ?? 'à faire',
            'priority' => $request->priority ?? 'moyenne',
            'project_id' => $project->id
        ]);

        // Assigner la tâche à des utilisateurs si spécifié
        if ($request->has('users')) {
            $task->users()->sync($request->users);
        }

        return new TaskResource($task->load('users'));
    }

    /**
     * Affiche une tâche spécifique
     */
    public function show(Project $project, Task $task)
    {
        if ($project->user_id !== Auth::id() || $task->project_id !== $project->id) {
            return response()->json(['error' => 'Non autorisé'], 403);
        }

        return new TaskResource($task->load('users'));
    }

    /**
     * Met à jour une tâche
     */
    public function update(UpdateTaskRequest $request, Project $project, Task $task)
    {
        if ($project->user_id !== Auth::id() || $task->project_id !== $project->id) {
            return response()->json(['error' => 'Non autorisé'], 403);
        }

        $task->update($request->validated());

        // Mettre à jour les assignations si spécifié
        if ($request->has('users')) {
            $task->users()->sync($request->users);
        }

        return new TaskResource($task->load('users'));
    }

    /**
     * Supprime une tâche
     */
    public function destroy(Project $project, Task $task)
    {
        if ($project->user_id !== Auth::id() || $task->project_id !== $project->id) {
            return response()->json(['error' => 'Non autorisé'], 403);
        }

        $task->delete();

        return response()->json(['message' => 'Tâche supprimée avec succès']);
    }
}