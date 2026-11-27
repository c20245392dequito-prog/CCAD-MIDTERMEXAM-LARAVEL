<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Http\Requests\StoreFurnitureModelRequest;
use App\Http\Requests\UpdateFurnitureModelRequest;
use App\Models\FurnitureModel;
use App\Services\FurnitureOrderService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Support\Facades\Storage;
use Inertia\Inertia;
use Inertia\Response;

class FurnitureModelManagementController extends Controller
{
    public function __construct(
        private FurnitureOrderService $service
    ) {}

    public function index(): Response
    {
        return Inertia::render('admin/furniture-models', [
            'furnitureModels' => FurnitureModel::withCount('customOrders')
                ->latest()
                ->paginate(10),
        ]);
    }

    public function store(StoreFurnitureModelRequest $request): RedirectResponse
    {
        $data = $request->validated();
        $payload = [
            'name' => $data['name'],
            'description' => $data['description'] ?? null,
            'base_cost' => $data['base_cost'],
            'image_fit' => $data['image_fit'] ?? 'cover',
            'image_position' => $data['image_position'] ?? 'center',
            'image_zoom' => $data['image_zoom'] ?? 100,
        ];

        if ($request->hasFile('image')) {
            $payload['image_path'] = $request->file('image')->store('furniture-models', 'public');
        } elseif (! empty($data['image_url_input'])) {
            $payload['image_path'] = trim($data['image_url_input']);
        }

        $this->service->createFurniture($payload);

        return back()->with('success', 'Furniture model created successfully.');
    }

    public function update(
        UpdateFurnitureModelRequest $request,
        FurnitureModel $furnitureModel
    ): RedirectResponse {
        $data = $request->validated();
        $payload = [
            'name' => $data['name'],
            'description' => $data['description'] ?? null,
            'base_cost' => $data['base_cost'],
            'image_fit' => $data['image_fit'] ?? $furnitureModel->image_fit ?? 'cover',
            'image_position' => $data['image_position'] ?? $furnitureModel->image_position ?? 'center',
            'image_zoom' => $data['image_zoom'] ?? $furnitureModel->image_zoom ?? 100,
        ];

        if ($request->boolean('remove_image')) {
            $this->deleteStoredImage($furnitureModel->image_path);
            $payload['image_path'] = null;
        } elseif ($request->hasFile('image')) {
            $this->deleteStoredImage($furnitureModel->image_path);
            $payload['image_path'] = $request->file('image')->store('furniture-models', 'public');
        } elseif (! empty($data['image_url_input'])) {
            $this->deleteStoredImage($furnitureModel->image_path);
            $payload['image_path'] = trim($data['image_url_input']);
        }

        $this->service->updateFurniture($furnitureModel, $payload);

        return back()->with('success', 'Furniture model updated successfully.');
    }

    public function destroy(FurnitureModel $furnitureModel): RedirectResponse
    {
        if ($furnitureModel->customOrders()->count() > 0) {
            return back()->with('error', 'Cannot delete this furniture model because it has associated customer orders.');
        }

        $this->deleteStoredImage($furnitureModel->image_path);
        $furnitureModel->delete();

        return back()->with('success', 'Furniture model deleted successfully.');
    }

    private function deleteStoredImage(?string $path): void
    {
        if ($path && ! str_starts_with($path, 'http://') && ! str_starts_with($path, 'https://') && ! str_starts_with($path, '/')) {
            Storage::disk('public')->delete($path);
        }
    }
}
