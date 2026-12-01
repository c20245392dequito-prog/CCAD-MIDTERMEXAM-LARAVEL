<?php

namespace Tests\Feature;

use App\Models\CustomOrder;
use App\Models\Finish;
use App\Models\FurnitureModel;
use App\Models\User;
use App\Models\WoodType;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class WoodcraftWorkflowTest extends TestCase
{
    use RefreshDatabase;

    private User $admin;
    private User $staff;
    private User $customer;
    private FurnitureModel $model;
    private WoodType $wood;
    private Finish $finish;

    protected function setUp(): void
    {
        parent::setUp();

        $this->admin = User::factory()->create([
            'email' => 'admin@woodcraft.com',
            'role' => 'admin',
        ]);

        $this->staff = User::factory()->create([
            'email' => 'staff@woodcraft.com',
            'role' => 'staff',
        ]);

        $this->customer = User::factory()->create([
            'email' => 'customer@example.com',
            'role' => 'customer',
        ]);

        $this->model = FurnitureModel::create([
            'name' => 'Bespoke Oak Dining Table',
            'description' => 'Solid dining table',
            'base_cost' => 10000.00,
        ]);

        $this->wood = WoodType::create([
            'name' => 'White Oak',
        ]);

        $this->finish = Finish::create([
            'color_name' => 'Walnut Stain',
        ]);
    }

    public function test_unified_login_authenticates_admin(): void
    {
        $response = $this->post('/login', [
            'email' => 'admin@woodcraft.com',
            'password' => 'password',
        ]);

        $this->assertAuthenticatedAs($this->admin);
        $response->assertRedirect(route('admin.dashboard'));
    }

    public function test_inertia_logout_works_for_all_roles(): void
    {
        foreach ([$this->admin, $this->staff, $this->customer] as $user) {
            $this->actingAs($user);

            $response = $this->withHeaders(['X-Inertia' => 'true'])
                ->post('/logout');

            $this->assertGuest();
            $response->assertStatus(409);
            $response->assertHeader('X-Inertia-Location', route('login'));
        }
    }

    public function test_unified_login_authenticates_staff(): void
    {
        $response = $this->post('/login', [
            'email' => 'staff@woodcraft.com',
            'password' => 'password',
        ]);

        $this->assertAuthenticatedAs($this->staff);
        $response->assertRedirect(route('staff.dashboard'));
    }

    public function test_unified_login_authenticates_customer(): void
    {
        $response = $this->post('/login', [
            'email' => 'customer@example.com',
            'password' => 'password',
        ]);

        $this->assertAuthenticatedAs($this->customer);
        $response->assertRedirect(route('dashboard', absolute: false));
    }

    public function test_unified_registration_registers_customer(): void
    {
        $response = $this->post('/register', [
            'name' => 'New Customer',
            'email' => 'newcustomer@example.com',
            'password' => 'password',
            'password_confirmation' => 'password',
        ]);

        $this->assertAuthenticated();
        $user = User::where('email', 'newcustomer@example.com')->first();
        $this->assertNotNull($user);
        $this->assertEquals('customer', $user->role);
        $response->assertRedirect(route('dashboard', absolute: false));
    }

    public function test_registration_rejects_admin_creation(): void
    {
        $response = $this->post('/register', [
            'name' => 'Attempted Admin',
            'email' => 'attempted.admin@woodcraft.com',
            'password' => 'password',
            'password_confirmation' => 'password',
            'role' => 'admin',
        ]);

        $this->assertGuest();
        $response->assertSessionHasErrors('role');
    }

    public function test_forgot_password_directly_redirects_to_password_reset_screen(): void
    {
        $admin = User::firstOrCreate(
            ['email' => 'c20245392.dequito@gmail.com'],
            [
                'name' => 'Jive Miguel Dequito',
                'password' => bcrypt('oldpassword'),
                'role' => 'admin',
            ]
        );

        $response = $this->post('/forgot-password', [
            'email' => 'c20245392.dequito@gmail.com',
        ]);

        $response->assertStatus(302);
        // Verify redirect to password.reset
        $this->assertStringContainsString('reset-password', $response->headers->get('Location'));
    }

    public function test_registration_creates_pending_staff_account_requiring_admin_approval(): void
    {
        $response = $this->post('/register', [
            'name' => 'New Staff Woodworker',
            'email' => 'newstaff@woodcraft.com',
            'password' => 'password',
            'password_confirmation' => 'password',
            'role' => 'staff',
        ]);

        $this->assertGuest();
        $user = User::where('email', 'newstaff@woodcraft.com')->first();
        $this->assertNotNull($user);
        $this->assertEquals('staff', $user->role);
        $this->assertEquals('pending', $user->approval_status);
        $response->assertRedirect(route('login', ['role' => 'staff']));
        $response->assertSessionHas('success');
    }

    public function test_pending_staff_account_cannot_login(): void
    {
        $pendingStaff = User::factory()->create([
            'email' => 'pendingstaff@woodcraft.com',
            'password' => bcrypt('password'),
            'role' => 'staff',
            'approval_status' => 'pending',
        ]);

        $response = $this->post('/login', [
            'email' => 'pendingstaff@woodcraft.com',
            'password' => 'password',
        ]);

        $this->assertGuest();
        $response->assertSessionHasErrors('email');
    }

    public function test_admin_can_approve_staff_account(): void
    {
        $pendingStaff = User::factory()->create([
            'email' => 'craftsman@woodcraft.com',
            'role' => 'staff',
            'approval_status' => 'pending',
        ]);

        $this->actingAs($this->admin);

        $response = $this->patch("/admin/users/{$pendingStaff->id}/approve");

        $response->assertSessionHas('success');
        $this->assertEquals('approved', $pendingStaff->fresh()->approval_status);

        // Once approved, staff can log in successfully
        $this->post('/logout');

        $loginResponse = $this->post('/login', [
            'email' => 'craftsman@woodcraft.com',
            'password' => 'password',
        ]);

        $this->assertAuthenticatedAs($pendingStaff);
        $loginResponse->assertRedirect(route('staff.dashboard'));
    }

    public function test_admin_verifying_40_percent_deposit_automatically_moves_order_to_in_production_and_can_mark_completed(): void
    {
        $this->actingAs($this->admin);

        $order = CustomOrder::create([
            'user_id' => $this->customer->id,
            'client_name' => 'Maria Customer',
            'contact_email' => 'customer@example.com',
            'furniture_model_id' => $this->model->id,
            'wood_type_id' => $this->wood->id,
            'finish_id' => $this->finish->id,
            'custom_dimensions' => 'Length 150cm x Width 90cm',
            'base_cost' => 10000,
            'customization_fee' => 1300,
            'deposit_paid' => 4520,
            'total_price' => 11300,
            'deposit_verified' => false,
            'manufacturing_status' => 'Pending',
        ]);

        // Admin verifies deposit (>= 40%) -> automatically transitions to In Production ("Still on Customization")
        $this->patch("/admin/orders/{$order->id}/deposit", [
            'deposit_paid' => 4520,
        ])->assertSessionHas('success');

        $order->refresh();
        $this->assertTrue((bool) $order->deposit_verified);
        $this->assertEquals('In Production', $order->manufacturing_status);

        // Admin can then mark it Completed
        $this->patch("/admin/orders/{$order->id}/status", [
            'manufacturing_status' => 'Completed',
        ])->assertSessionHas('success');

        $this->assertEquals('Completed', $order->fresh()->manufacturing_status);
    }

    public function test_admin_can_upload_and_adjust_furniture_model_image(): void
    {
        $this->actingAs($this->admin);
        \Illuminate\Support\Facades\Storage::fake('public');

        $file = \Illuminate\Http\UploadedFile::fake()->image('oak-table.jpg', 800, 600);

        $response = $this->post('/admin/furniture-models', [
            'name' => 'Atelier Dining Table',
            'description' => 'Handcrafted solid table',
            'base_cost' => 15000,
            'image' => $file,
            'image_fit' => 'contain',
            'image_position' => 'top',
            'image_zoom' => 125,
        ]);

        $response->assertSessionHasNoErrors();

        $created = FurnitureModel::where('name', 'Atelier Dining Table')->first();
        $this->assertNotNull($created);
        $this->assertNotNull($created->image_path);
        $this->assertEquals('contain', $created->image_fit);
        $this->assertEquals('top', $created->image_position);
        $this->assertEquals(125, $created->image_zoom);
        $this->assertStringContainsString('/storage/', $created->image_url);
        \Illuminate\Support\Facades\Storage::disk('public')->assertExists($created->image_path);
    }

    public function test_admin_can_delete_furniture_model_even_with_linked_orders(): void
    {
        $this->actingAs($this->admin);

        $order = CustomOrder::create([
            'user_id' => $this->customer->id,
            'client_name' => 'Maria Customer',
            'contact_email' => 'customer@example.com',
            'furniture_model_id' => $this->model->id,
            'wood_type_id' => $this->wood->id,
            'finish_id' => $this->finish->id,
            'custom_dimensions' => 'Length 150cm x Width 90cm',
            'base_cost' => 10000,
            'customization_fee' => 1300,
            'deposit_paid' => 4520,
            'total_price' => 11300,
            'manufacturing_status' => 'Pending',
        ]);

        $this->delete("/admin/furniture-models/{$this->model->id}")
            ->assertSessionHas('success');

        $this->assertNull(FurnitureModel::find($this->model->id));
        $this->assertNull(CustomOrder::find($order->id));
    }

    public function test_staff_can_verify_deposit_and_auto_start_customization(): void
    {
        $this->actingAs($this->staff);

        $order = CustomOrder::create([
            'user_id' => $this->customer->id,
            'client_name' => 'Maria Customer',
            'contact_email' => 'customer@example.com',
            'furniture_model_id' => $this->model->id,
            'wood_type_id' => $this->wood->id,
            'finish_id' => $this->finish->id,
            'custom_dimensions' => 'Length 150cm x Width 90cm',
            'base_cost' => 10000,
            'customization_fee' => 1300,
            'deposit_paid' => 4520,
            'total_price' => 11300,
            'deposit_verified' => false,
            'manufacturing_status' => 'Pending',
        ]);

        $this->patch("/staff/orders/{$order->id}/deposit", [
            'deposit_paid' => 4520,
        ])->assertSessionHas('success');

        $order->refresh();
        $this->assertTrue((bool) $order->deposit_verified);
        $this->assertEquals($this->staff->id, $order->verified_by_user_id);
        $this->assertEquals('In Production', $order->manufacturing_status);
    }

    public function test_admin_can_cancel_staff_account(): void
    {
        $pendingStaff = User::factory()->create([
            'email' => 'unwantedstaff@woodcraft.com',
            'role' => 'staff',
            'approval_status' => 'pending',
        ]);

        $this->actingAs($this->admin);

        $response = $this->patch("/admin/users/{$pendingStaff->id}/cancel");

        $response->assertSessionHas('success');
        $this->assertEquals('rejected', $pendingStaff->fresh()->approval_status);

        // Cancelled staff cannot log in
        $this->post('/logout');

        $loginResponse = $this->post('/login', [
            'email' => 'unwantedstaff@woodcraft.com',
            'password' => 'password',
        ]);

        $this->assertGuest();
        $loginResponse->assertSessionHasErrors('email');
    }

    public function test_customer_can_submit_custom_order(): void
    {
        $this->actingAs($this->customer);

        $response = $this->post('/customer/orders', [
            'client_name' => 'Maria Customer',
            'contact_email' => 'Customer@Example.com', // test email lowercase trimming
            'furniture_model_id' => $this->model->id,
            'wood_type_id' => $this->wood->id,
            'finish_id' => $this->finish->id,
            'custom_dimensions' => '<b>Length 200cm</b> x Width 100cm',
            'customization_fee' => 2000,
            'deposit_paid' => 1000,
        ]);

        $order = CustomOrder::first();

        $this->assertNotNull($order);
        $this->assertEquals($this->customer->id, $order->user_id);
        $this->assertEquals('customer@example.com', $order->contact_email);
        $this->assertEquals('Length 200cm x Width 100cm', $order->custom_dimensions);
        $this->assertEquals('10000.00', $order->base_cost);
        $this->assertEquals('2500.00', $order->customization_fee);
        $this->assertEquals('12500.00', $order->total_price);
        $this->assertEquals('Pending', $order->manufacturing_status);
        $response->assertRedirect(route('customer.orders.track', $order->id));
    }

    public function test_customer_can_cancel_pending_order_and_update_deposit(): void
    {
        $this->actingAs($this->customer);

        $order = CustomOrder::create([
            'user_id' => $this->customer->id,
            'client_name' => 'Maria Customer',
            'contact_email' => 'customer@example.com',
            'furniture_model_id' => $this->model->id,
            'wood_type_id' => $this->wood->id,
            'finish_id' => $this->finish->id,
            'custom_dimensions' => 'Length 150cm x Width 90cm',
            'base_cost' => 10000,
            'customization_fee' => 1300,
            'deposit_paid' => 1000,
            'total_price' => 11300,
            'manufacturing_status' => 'Pending',
        ]);

        // Update deposit
        $this->patch("/customer/orders/{$order->id}/deposit", [
            'deposit_paid' => 5000,
        ])->assertSessionHas('success');
        $this->assertEquals('5000.00', $order->fresh()->deposit_paid);

        // Cancel pending order
        $this->patch("/customer/orders/{$order->id}/cancel")
            ->assertSessionHas('success');
        $this->assertEquals('Cancelled', $order->fresh()->manufacturing_status);
    }

    public function test_in_production_status_rejected_when_deposit_below_40_percent(): void
    {
        $this->actingAs($this->admin);

        $order = CustomOrder::create([
            'client_name' => 'John Doe',
            'contact_email' => 'john@example.com',
            'furniture_model_id' => $this->model->id,
            'wood_type_id' => $this->wood->id,
            'finish_id' => $this->finish->id,
            'custom_dimensions' => '100 x 50 cm',
            'base_cost' => 10000,
            'customization_fee' => 0,
            'deposit_paid' => 2000, // 20% (< 40%)
            'total_price' => 10000,
            'manufacturing_status' => 'Pending',
        ]);

        $response = $this->patch("/staff/orders/{$order->id}/status", [
            'manufacturing_status' => 'In Production',
        ]);

        $response->assertSessionHasErrors('deposit_paid');
        $this->assertEquals('Pending', $order->fresh()->manufacturing_status);
    }

    public function test_in_production_allowed_when_deposit_meets_40_percent(): void
    {
        $this->actingAs($this->staff);

        $order = CustomOrder::create([
            'client_name' => 'John Doe',
            'contact_email' => 'john@example.com',
            'furniture_model_id' => $this->model->id,
            'wood_type_id' => $this->wood->id,
            'finish_id' => $this->finish->id,
            'custom_dimensions' => '100 x 50 cm',
            'base_cost' => 10000,
            'customization_fee' => 0,
            'deposit_paid' => 4000, // 40%
            'total_price' => 10000,
            'manufacturing_status' => 'Pending',
        ]);

        $response = $this->patch("/staff/orders/{$order->id}/status", [
            'manufacturing_status' => 'In Production',
        ]);

        $response->assertSessionHasNoErrors();
        $this->assertEquals('In Production', $order->fresh()->manufacturing_status);
    }

    public function test_customer_cannot_track_another_customers_order(): void
    {
        $otherCustomer = User::factory()->create([
            'email' => 'other@example.com',
            'role' => 'customer',
        ]);

        $order = CustomOrder::create([
            'user_id' => $otherCustomer->id,
            'client_name' => 'Other Client',
            'contact_email' => 'other@example.com',
            'furniture_model_id' => $this->model->id,
            'wood_type_id' => $this->wood->id,
            'finish_id' => $this->finish->id,
            'custom_dimensions' => '100 x 50 cm',
            'base_cost' => 10000,
            'customization_fee' => 0,
            'deposit_paid' => 4000,
            'total_price' => 10000,
            'manufacturing_status' => 'Pending',
        ]);

        $this->actingAs($this->customer);

        $response = $this->get("/customer/orders/{$order->id}/track");

        $response->assertStatus(403);
    }
}
