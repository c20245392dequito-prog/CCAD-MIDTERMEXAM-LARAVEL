<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class StoreCustomOrderRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            // Mandatory customer information
            'client_name'      => 'required|string|max:255',
            'contact_email'    => 'required|email|max:255',
            'contact_number'   => 'required|string|max:30',
            'delivery_address' => 'required|string|max:1000',

            // Order configuration
            'furniture_model_id' => 'required|exists:furniture_models,id',
            'wood_type_id'       => 'required|exists:wood_types,id',
            'finish_id'          => 'required|exists:finishes,id',
            'custom_dimensions'  => 'required|string|max:1000',
            'customization_fee'  => 'nullable|numeric|min:0',
            'deposit_paid'       => 'required|numeric|min:0',

            'manufacturing_status' => [
                'sometimes',
                Rule::in(['Pending', 'In Production', 'Completed', 'Cancelled']),
            ],
        ];
    }

    public function messages(): array
    {
        return [
            'client_name.required'      => 'Please enter your full name.',
            'contact_email.required'    => 'Please enter your email address.',
            'contact_email.email'       => 'Please enter a valid email address.',
            'contact_number.required'   => 'Please enter your contact number.',
            'delivery_address.required' => 'Please enter your complete delivery address.',
            'furniture_model_id.required' => 'Please select a furniture model.',
            'furniture_model_id.exists'   => 'The selected furniture model does not exist.',
            'wood_type_id.required' => 'Please select a wood type.',
            'wood_type_id.exists'   => 'The selected wood type does not exist.',
            'finish_id.required' => 'Please select a finish.',
            'finish_id.exists'   => 'The selected finish does not exist.',
            'custom_dimensions.required' => 'Please enter the custom dimensions.',
            'deposit_paid.required' => 'Please enter the deposit amount.',
            'deposit_paid.min'      => 'The deposit cannot be negative.',
        ];
    }
}
