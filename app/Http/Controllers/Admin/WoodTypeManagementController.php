<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\WoodType;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class WoodTypeManagementController extends Controller
{
    public function index(): Response
    {
        return Inertia::render('admin/wood-types', [
            'woodTypes' => WoodType::withCount('customOrders')->latest()->paginate(10),
        ]);
    }

    public function store(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'name' => 'required|string|max:255|unique:wood_types,name',
        ]);

        WoodType::create($validated);

        return back()->with('success', 'Wood type created successfully.');
    }

    public function update(Request $request, WoodType $woodType): RedirectResponse
    {
        $validated = $request->validate([
            'name' => 'required|string|max:255|unique:wood_types,name,' . $woodType->id,
        ]);

        $woodType->update($validated);

        return back()->with('success', 'Wood type updated successfully.');
    }

    public function destroy(WoodType $woodType): RedirectResponse
    {
        if ($woodType->customOrders()->count() > 0) {
            return back()->with('error', 'Cannot delete this wood type because it is referenced in custom orders.');
        }

        $woodType->delete();

        return back()->with('success', 'Wood type deleted successfully.');
    }
}
