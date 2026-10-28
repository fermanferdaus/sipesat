<?php

test('it returns successful health response for api v1', function () {
    $response = $this->getJson('/api/v1/health');

    $response->assertOk()
        ->assertJson([
            'success' => true,
            'message' => 'API v1 is healthy',
        ])
        ->assertJsonStructure([
            'success',
            'message',
            'data' => [
                'service',
                'status',
                'environment',
                'timestamp',
            ],
            'errors',
        ]);
});
