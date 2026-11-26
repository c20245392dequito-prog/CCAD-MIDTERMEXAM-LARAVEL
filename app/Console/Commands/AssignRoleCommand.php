<?php

namespace App\Console\Commands;

use App\Models\User;
use Illuminate\Console\Command;
use Illuminate\Support\Facades\Hash;

class AssignRoleCommand extends Command
{
    /**
     * The name and signature of the console command.
     *
     * @var string
     */
    protected $signature = 'woodcraft:user 
                            {email : The email of the user}
                            {--role=admin : The role to assign (admin, staff, customer)}
                            {--name= : Name if creating a new user}
                            {--password= : Password if creating a new user}';

    /**
     * The console command description.
     *
     * @var string
     */
    protected $description = 'Create or update a user with a specific role (admin, staff, customer)';

    /**
     * Execute the console command.
     */
    public function handle(): int
    {
        $email = strtolower(trim($this->argument('email')));
        $role = strtolower(trim($this->option('role')));

        if (! in_array($role, ['admin', 'staff', 'customer'], true)) {
            $this->error("Invalid role '{$role}'. Allowed roles: admin, staff, customer.");

            return self::FAILURE;
        }

        $user = User::where('email', $email)->first();

        if ($user) {
            $updates = ['role' => $role];
            if ($this->option('password')) {
                $updates['password'] = Hash::make($this->option('password'));
            }
            $user->update($updates);
            $this->info("Updated user '{$user->email}' to role: [{$role}]. Password has been updated.");

            return self::SUCCESS;
        }

        $name = $this->option('name') ?? $this->ask('Enter user name:');
        $password = $this->option('password') ?? 'password';

        $user = User::create([
            'name' => $name,
            'email' => $email,
            'password' => Hash::make($password),
            'role' => $role,
        ]);

        $this->info("Created new user '{$user->email}' with role: [{$role}]. Default password: {$password}");

        return self::SUCCESS;
    }
}
