<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class UpdateFurnitureModelRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        $model = $this->route('furnitureModel') ?? $this->route('furniture_model');
        $id = is_object($model) ? $model->id : $model;

        return [
            'name' => [
                'required',
                'string',
                'max:255',
                Rule::unique('furniture_models', 'name')->ignore($id),
            ],
            'description' => 'nullable|string',
            'base_cost' => 'required|numeric|min:0',
            'image' => 'nullable|image|mimes:jpg,jpeg,png,webp,gif|max:5120',
            'image_url_input' => 'nullable|string|max:1000',
            'remove_image' => 'nullable|boolean',
            'image_fit' => 'nullable|string|in:cover,contain',
            'image_position' => 'nullable|string|in:center,top,bottom,left,right',
            'image_zoom' => 'nullable|integer|min:100|max:160',
        ];
    }

    public function messages(): array
    {
        return [
            'name.required' => 'Please enter the furniture model name.',
            'name.unique' => 'This furniture model already exists.',
            'name.max' => 'The furniture model name cannot exceed 255 characters.',
            'description.string' => 'The description must be text.',
            'base_cost.required' => 'Please enter the base cost.',
            'base_cost.numeric' => 'The base cost must be a valid number.',
            'base_cost.min' => 'The base cost cannot be negative.',
            'image.image' => 'The uploaded file must be an image.',
            'image.max' => 'The image may not be larger than 5MB.',
        ];
    }
}
