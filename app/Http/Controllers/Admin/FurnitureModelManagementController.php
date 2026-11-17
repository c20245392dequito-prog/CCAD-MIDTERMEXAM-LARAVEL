<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Http\Requests\StoreFurnitureModelRequest;
use App\Http\Requests\UpdateFurnitureModelRequest;
use App\Models\FurnitureModel;
use App\Services\FurnitureOrderService;
use Illuminate\Http\RedirectResponse;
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
        $this->service->createFurniture($request->validated());

        return back()->with('success', 'Furniture model created successfully.');
    }

    public function update(
        UpdateFurnitureModelRequest $request,
        FurnitureModel $furnitureModel
    ): RedirectResponse {
        $this->service->updateFurniture($furnitureModel, $request->validated());

        return back()->with('success', 'Furniture model updated successfully.');
    }

    public function destroy(FurnitureModel $furnitureModel): RedirectResponse
    {
        if ($furnitureModel->customOrders()->count() > 0) {
            return back()->with('error', 'Cannot delete this furniture model because it has associated customer orders.');
        }

        $furnitureModel->delete();

        return back()->with('success', 'Furniture model deleted successfully.');
    }
}
