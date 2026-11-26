<?php

namespace Database\Seeders;

use App\Models\Finish;
use App\Models\FurnitureModel;
use App\Models\WoodType;
use Illuminate\Database\Seeder;

class WoodcraftCatalogSeeder extends Seeder
{
    public function run(): void
    {
        // Wood Types
        $woodTypes = [
            'White Oak',
            'Mahogany',
            'Teak',
            'Narra (Philippine Rosewood)',
            'Black Walnut',
            'Hard Maple',
            'Japanese Cedar',
        ];

        foreach ($woodTypes as $name) {
            WoodType::firstOrCreate(['name' => $name]);
        }

        // Finishes & Tones
        $finishes = [
            'Natural Clear Satin',
            'Warm Walnut Stain',
            'Deep Espresso Stain',
            'Golden Honey Oak',
            'Regal Mahogany Gloss',
            'Matte Charcoal Black',
            'Weathered Driftwood Grey',
            'Danish Oil Hand-Rubbed',
        ];

        foreach ($finishes as $colorName) {
            Finish::firstOrCreate(['color_name' => $colorName]);
        }

        // Also ensure some top-quality Furniture Models exist if few
        $models = [
            [
                'name' => 'Artisan Oak Dining Table',
                'description' => 'Solid hardwood 6-to-8 seater dining centerpiece featuring chamfered edges and mortise-and-tenon joinery.',
                'base_cost' => 18500.00,
            ],
            [
                'name' => 'Mid-Century Executive Desk',
                'description' => 'Sleek ergonomic executive desk with integrated wire pass-through, dual soft-close drawers, and tapered legs.',
                'base_cost' => 14200.00,
            ],
            [
                'name' => 'Minimalist Platform Bed Frame',
                'description' => 'Floating platform timber bed with slatted base support and seamless headboard styling.',
                'base_cost' => 22000.00,
            ],
            [
                'name' => 'Industrial Slatted Coffee Table',
                'description' => 'Heavy-duty architectural coffee table with bottom storage shelf and reinforced timber joinery.',
                'base_cost' => 8500.00,
            ],
            [
                'name' => 'Modern Bookshelf Credenza',
                'description' => 'Multi-tier modular shelving unit with fluted timber cabinet doors and adjustable shelf heights.',
                'base_cost' => 16800.00,
            ],
        ];

        foreach ($models as $m) {
            FurnitureModel::firstOrCreate(
                ['name' => $m['name']],
                [
                    'description' => $m['description'],
                    'base_cost' => $m['base_cost'],
                ]
            );
        }
    }
}
