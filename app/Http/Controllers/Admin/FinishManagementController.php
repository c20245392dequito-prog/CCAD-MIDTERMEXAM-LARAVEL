<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Finish;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class FinishManagementController extends Controller
{
    public function index(): Response
    {
        return Inertia::render('admin/finishes', [
            'finishes' => Finish::withCount('customOrders')->latest()->paginate(10),
        ]);
    }

    public function store(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'color_name' => 'required|string|max:255|unique:finishes,color_name',
        ]);

        Finish::create($validated);

        return back()->with('success', 'Finish color created successfully.');
    }

    public function update(Request $request, Finish $finish): RedirectResponse
    {
        $validated = $request->validate([
            'color_name' => 'required|string|max:255|unique:finishes,color_name,' . $finish->id,
        ]);

        $finish->update($validated);

        return back()->with('success', 'Finish color updated successfully.');
    }

    public function destroy(Finish $finish): RedirectResponse
    {
        if ($finish->customOrders()->count() > 0) {
            return back()->with('error', 'Cannot delete this finish color because it is referenced in custom orders.');
        }

        $finish->delete();

        return back()->with('success', 'Finish color deleted successfully.');
    }
}
