<?php

use App\Http\Controllers\Auth\AuthenticatedSessionController;
use App\Http\Controllers\Auth\ConfirmablePasswordController;
use App\Http\Controllers\Auth\EmailVerificationNotificationController;
use App\Http\Controllers\Auth\EmailVerificationPromptController;
use App\Http\Controllers\Auth\NewPasswordController;
use App\Http\Controllers\Auth\PasswordResetLinkController;
use App\Http\Controllers\Auth\RegisteredUserController;
use App\Http\Controllers\Auth\VerifyEmailController;
use Illuminate\Support\Facades\Route;

Route::middleware('guest')->group(function () {
    // Primary Unified Authentication Endpoints
    Route::get('login', [AuthenticatedSessionController::class, 'create'])->name('login');
    Route::post('login', [AuthenticatedSessionController::class, 'store']);

    Route::get('register', [RegisteredUserController::class, 'create'])->name('register');
    Route::post('register', [RegisteredUserController::class, 'store']);

    // Dedicated Role Login Endpoints (Passes Role Context)
    Route::get('customer/login', fn () => redirect()->route('login', ['role' => 'customer', 'tab' => 'login']))->name('customer.login');
    Route::post('customer/login', [AuthenticatedSessionController::class, 'store']);

    Route::get('customer/register', fn () => redirect()->route('register', ['role' => 'customer', 'tab' => 'register']))->name('customer.register');
    Route::post('customer/register', [RegisteredUserController::class, 'store']);

    Route::get('staff/login', fn () => redirect()->route('login', ['role' => 'staff', 'tab' => 'login']))->name('staff.login');
    Route::post('staff/login', [AuthenticatedSessionController::class, 'store']);

    Route::get('staff/register', fn () => redirect()->route('register', ['role' => 'staff', 'tab' => 'register']))->name('staff.register');
    Route::post('staff/register', [RegisteredUserController::class, 'store']);

    Route::get('admin/login', fn () => redirect()->route('login', ['role' => 'admin', 'tab' => 'login']))->name('admin.login');
    Route::post('admin/login', [AuthenticatedSessionController::class, 'store']);

    // Admin registration is closed (admins are provisioned via administrative governance)
    Route::get('admin/register', fn () => redirect()->route('login', ['role' => 'admin', 'tab' => 'login']))->name('admin.register');
    Route::post('admin/register', fn () => redirect()->route('login', ['role' => 'admin', 'tab' => 'login']));

    Route::get('management/login', fn () => redirect()->route('login', ['role' => 'admin', 'tab' => 'login']))->name('management.login');
    Route::post('management/login', [AuthenticatedSessionController::class, 'store']);

    Route::get('management/register', fn () => redirect()->route('register', ['role' => 'admin', 'tab' => 'register']))->name('management.register');
    Route::post('management/register', [RegisteredUserController::class, 'store']);

    // Password Reset
    Route::get('forgot-password', [PasswordResetLinkController::class, 'create'])
        ->name('password.request');
    Route::post('forgot-password', [PasswordResetLinkController::class, 'store'])
        ->name('password.email');

    Route::get('reset-password/{token}', [NewPasswordController::class, 'create'])
        ->name('password.reset');
    Route::post('reset-password', [NewPasswordController::class, 'store'])
        ->name('password.store');
});

Route::middleware('auth')->group(function () {
    Route::get('verify-email', EmailVerificationPromptController::class)
        ->name('verification.notice');

    Route::get('verify-email/{id}/{hash}', VerifyEmailController::class)
        ->middleware(['signed', 'throttle:6,1'])
        ->name('verification.verify');

    Route::post('email/verification-notification', [EmailVerificationNotificationController::class, 'store'])
        ->middleware('throttle:6,1')
        ->name('verification.send');

    Route::get('confirm-password', [ConfirmablePasswordController::class, 'show'])
        ->name('password.confirm');
    Route::post('confirm-password', [ConfirmablePasswordController::class, 'store']);

    Route::post('logout', [AuthenticatedSessionController::class, 'destroy'])
        ->name('logout');
});
