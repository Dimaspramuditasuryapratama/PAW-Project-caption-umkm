
const { defineConfig } = require('vitest/config');

module.exports = defineConfig({
    test: {
        environment: 'node',
        include: [ 
            'tests/unit/**/*.test.js',
    'tests/integration/**/*.test.js'
        ],
        coverage: {
            provider: 'v8',
            reporter: ['text', 'html'],
            include: [
                'controllers/**/*.js',
                'models/**/*.js',
                'services/**/*.js',
                'middlewares/**/*.js'
            ],
            exclude: [
                '**/*.test.js',
                'node_modules/**'
            ]
        }
    }
});
