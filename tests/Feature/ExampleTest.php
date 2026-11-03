<?php

use App\Models\Service;
use Database\Seeders\RoleSeeder;
use Database\Seeders\ServiceSeeder;
use Database\Seeders\SiteSettingSeeder;

test('landing page returns a successful response with services and faqs', function () {
    $this->seed([
        RoleSeeder::class,
        ServiceSeeder::class,
        SiteSettingSeeder::class,
    ]);

    $response = $this->get(route('home'));

    $response->assertOk();
    $response->assertInertia(fn ($page) => $page
        ->component('welcome')
        ->has('services', 5)
        ->has('faqs')
        ->has('contact')
    );
});

test('public services catalog page returns active services', function () {
    $this->seed([
        RoleSeeder::class,
        ServiceSeeder::class,
    ]);

    $response = $this->get(route('public.services'));

    $response->assertOk();
    $response->assertInertia(fn ($page) => $page
        ->component('public/services')
        ->has('services', 5)
    );
});

test('public service detail page returns service requirements and form fields', function () {
    $this->seed([
        RoleSeeder::class,
        ServiceSeeder::class,
    ]);

    $service = Service::where('code', 'skck')->firstOrFail();

    $response = $this->get(route('public.service.detail', ['service' => $service->code]));

    $response->assertOk();
    $response->assertInertia(fn ($page) => $page
        ->component('public/service-detail')
        ->where('service.code', 'skck')
        ->has('service.requirements')
        ->has('service.form_fields')
    );
});
